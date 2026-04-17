import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { formatPrice, formatDate } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const session = await requireAuth();
    const cursor = request.nextUrl.searchParams.get("cursor") || undefined;
    const limit = Math.min(20, Math.max(1, parseInt(request.nextUrl.searchParams.get("limit") || "10")));

    const orders = await db.order.findMany({
      where: { userId: session.user.id },
      include: {
        items: {
          select: {
            id: true,
            title: true,
            price: true,
            quantity: true,
            product: { select: { slug: true, previewImageKey: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });

    const hasMore = orders.length > limit;
    const items = orders.slice(0, limit);
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    return Response.json({
      orders: items.map((o: typeof items[number]) => ({
        id: o.id,
        total: formatPrice(o.totalAmount),
        totalRaw: o.totalAmount,
        status: o.status,
        itemCount: o.items.length,
        items: o.items.map((item: typeof o.items[number]) => ({
          id: item.id,
          title: item.title,
          price: formatPrice(item.price),
          quantity: item.quantity,
          imageUrl: item.product?.previewImageKey || null,
          slug: item.product?.slug || null,
        })),
        createdAt: formatDate(o.createdAt),
      })),
      nextCursor,
      hasMore,
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Mobile orders error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
