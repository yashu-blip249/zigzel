import { db } from "@/lib/db";
import { formatPrice, formatDate } from "@/lib/utils";

export async function GET() {
  try {
    const products = await db.product.findMany({
      where: { status: "PUBLISHED", isFeatured: true },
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
        category: { select: { id: true, name: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    return Response.json({
      products: products.map((p: typeof products[number]) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        shortDescription: p.shortDescription,
        price: formatPrice(p.price),
        priceRaw: p.price,
        compareAtPrice: p.compareAtPrice ? formatPrice(p.compareAtPrice) : null,
        imageUrl: p.previewImageKey,
        rating: p.averageRating,
        reviewCount: p.reviewCount,
        category: p.category,
        createdAt: formatDate(p.createdAt),
      })),
    });
  } catch (error) {
    console.error("Mobile featured error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
