import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { validateOwnerApiKey, unauthorizedResponse } from "@/lib/owner-auth";

export async function GET(request: NextRequest) {
  if (!validateOwnerApiKey(request)) return unauthorizedResponse();

  try {
    const from = request.nextUrl.searchParams.get("from")
      ? new Date(request.nextUrl.searchParams.get("from")!)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const to = request.nextUrl.searchParams.get("to")
      ? new Date(request.nextUrl.searchParams.get("to")!)
      : new Date();

    const [totalUsers, newUsers, usersWithOrders, totalOrders] = await Promise.all([
      db.user.count(),
      db.user.count({ where: { createdAt: { gte: from, lte: to } } }),
      db.user.count({ where: { orders: { some: { status: "COMPLETED" } } } }),
      db.order.count({ where: { status: "COMPLETED" } }),
    ]);

    const topCustomers = await db.user.findMany({
      where: { orders: { some: { status: "COMPLETED" } } },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
      orderBy: { orders: { _count: "desc" } },
      take: 10,
    });

    return Response.json({
      totalUsers,
      newUsers,
      customersWithPurchases: usersWithOrders,
      totalOrders,
      conversionRate: totalUsers > 0 ? Math.round((usersWithOrders / totalUsers) * 10000) / 100 : 0,
      topCustomers: topCustomers.map((c: typeof topCustomers[number]) => ({
        id: c.id,
        name: c.name,
        email: c.email,
        orderCount: c._count.orders,
        joinedAt: c.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Customer analytics error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
