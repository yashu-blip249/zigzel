import { db } from "@/lib/db";

export async function GET() {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Get top 12 products by salesCount, filtering to those with sales
    // Since salesCount is cumulative, we use it as the trending signal
    const products = await db.product.findMany({
      where: {
        status: "PUBLISHED",
        salesCount: { gt: 0 },
      },
      select: {
        id: true,
        slug: true,
        title: true,
        shortDescription: true,
        price: true,
        compareAtPrice: true,
        previewImageKey: true,
        averageRating: true,
        reviewCount: true,
        salesCount: true,
        createdAt: true,
      },
      orderBy: { salesCount: "desc" },
      take: 12,
    });

    return Response.json({ products });
  } catch (error) {
    console.error("Trending GET error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
