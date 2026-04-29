import { db } from "@/lib/db";
import { requireSeller } from "@/lib/auth";

export async function GET() {
  try {
    const { seller } = await requireSeller();

    const [products, orderItems, salesAgg] = await Promise.all([
      db.product.findMany({
        where: { sellerId: seller.id },
        select: {
          id: true,
          title: true,
          slug: true,
          price: true,
          salesCount: true,
          averageRating: true,
          reviewCount: true,
          _count: { select: { orderItems: true } },
        },
        orderBy: { salesCount: "desc" },
      }),
      db.orderItem.findMany({
        where: { product: { sellerId: seller.id } },
        select: { price: true, quantity: true },
      }),
      db.product.aggregate({
        where: { sellerId: seller.id },
        _sum: { salesCount: true },
      }) as Promise<{ _sum: { salesCount: number | null } }>,
    ]);

    const totalRevenue = orderItems.reduce((sum: number, item: { price: number; quantity: number }) => sum + item.price * item.quantity, 0);
    const totalProductSales = salesAgg._sum.salesCount ?? 0;
    const totalSales = orderItems.length;

    const topProducts = products.slice(0, 10).map((p: typeof products[number]) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      price: p.price,
      totalSales: p.salesCount,
      sales: p._count.orderItems,
      revenue: p._count.orderItems * p.price,
      averageRating: p.averageRating,
      reviewCount: p.reviewCount,
    }));

    return Response.json({
      totalRevenue,
      totalProductSales,
      totalSales,
      totalProducts: products.length,
      topProducts,
    });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message === "Unauthorized" || error.message === "Not an approved seller")) {
      return Response.json({ error: error.message }, { status: error.message === "Unauthorized" ? 401 : 403 });
    }
    console.error("Seller analytics error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
