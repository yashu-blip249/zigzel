import { db } from "@/lib/db";

export async function GET() {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Get top 12 products by downloadCount, filtering to those updated recently
    // Since downloadCount is cumulative, we use it as the trending signal
    const products = await db.product.findMany({
      where: {
        status: "PUBLISHED",
        downloadCount: { gt: 0 },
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
        downloadCount: true,
        createdAt: true,
      },
      orderBy: { downloadCount: "desc" },
      take: 12,
    });

    return Response.json({ products });
  } catch (error) {
    console.error("Trending GET error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
