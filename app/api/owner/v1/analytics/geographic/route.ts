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

    const pageViews = await db.pageView.groupBy({
      by: ["country"],
      where: {
        country: { not: null },
        createdAt: { gte: from, lte: to },
      },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
      take: 50,
    });

    const countries = pageViews.map((pv: typeof pageViews[number]) => ({
      country: pv.country,
      views: pv._count.id,
    }));

    return Response.json({
      countries,
      from: from.toISOString(),
      to: to.toISOString(),
    });
  } catch (error) {
    console.error("Geographic analytics error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
