import { db } from "@/lib/db";

export async function GET() {
  try {
    const products = await db.product.findMany({
      where: {
        status: "PUBLISHED",
        isFeatured: true,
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
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    });

    return Response.json({ products });
  } catch (error) {
    console.error("Staff picks GET error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
