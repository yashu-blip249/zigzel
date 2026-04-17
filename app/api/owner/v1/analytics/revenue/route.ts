import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { validateOwnerApiKey, unauthorizedResponse } from "@/lib/owner-auth";

const querySchema = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
});

export async function GET(request: NextRequest) {
  if (!validateOwnerApiKey(request)) return unauthorizedResponse();

  try {
    const parsed = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
    const from = parsed.data?.from ? new Date(parsed.data.from) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const to = parsed.data?.to ? new Date(parsed.data.to) : new Date();

    const orders = await db.order.findMany({
      where: {
        status: "COMPLETED",
        createdAt: { gte: from, lte: to },
      },
      select: { totalAmount: true, createdAt: true },
    });

    const totalRevenue = orders.reduce((sum: number, o: { totalAmount: number }) => sum + o.totalAmount, 0);
    const orderCount = orders.length;

    // Group by day
    const dailyRevenue: Record<string, { revenue: number; orders: number }> = {};
    for (const order of orders) {
      const day = order.createdAt.toISOString().split("T")[0];
      if (!dailyRevenue[day]) dailyRevenue[day] = { revenue: 0, orders: 0 };
      dailyRevenue[day].revenue += order.totalAmount;
      dailyRevenue[day].orders += 1;
    }

    const daily = Object.entries(dailyRevenue)
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return Response.json({
      totalRevenue,
      orderCount,
      averageOrderValue: orderCount > 0 ? Math.round(totalRevenue / orderCount) : 0,
      from: from.toISOString(),
      to: to.toISOString(),
      daily,
    });
  } catch (error) {
    console.error("Revenue analytics error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
