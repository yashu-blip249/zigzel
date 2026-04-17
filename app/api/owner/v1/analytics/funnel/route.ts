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

    const dateFilter = { gte: from, lte: to };

    const [productViews, cartViews, checkoutViews, completedOrders] = await Promise.all([
      db.pageView.count({
        where: { path: { startsWith: "/products/" }, createdAt: dateFilter },
      }),
      db.pageView.count({
        where: { path: "/cart", createdAt: dateFilter },
      }),
      db.pageView.count({
        where: { path: { startsWith: "/checkout" }, createdAt: dateFilter },
      }),
      db.order.count({
        where: { status: "COMPLETED", createdAt: dateFilter },
      }),
    ]);

    return Response.json({
      funnel: [
        { step: "product_view", count: productViews },
        { step: "cart", count: cartViews },
        { step: "checkout", count: checkoutViews },
        { step: "purchase", count: completedOrders },
      ],
      conversionRates: {
        viewToCart: productViews > 0 ? Math.round((cartViews / productViews) * 10000) / 100 : 0,
        cartToCheckout: cartViews > 0 ? Math.round((checkoutViews / cartViews) * 10000) / 100 : 0,
        checkoutToPurchase: checkoutViews > 0 ? Math.round((completedOrders / checkoutViews) * 10000) / 100 : 0,
        overall: productViews > 0 ? Math.round((completedOrders / productViews) * 10000) / 100 : 0,
      },
      from: from.toISOString(),
      to: to.toISOString(),
    });
  } catch (error) {
    console.error("Funnel analytics error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
