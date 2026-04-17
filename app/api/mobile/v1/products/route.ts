import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { formatPrice, formatDate } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const url = request.nextUrl;
    const cursor = url.searchParams.get("cursor") || undefined;
    const limit = Math.min(30, Math.max(1, parseInt(url.searchParams.get("limit") || "20")));
    const categoryId = url.searchParams.get("categoryId") || undefined;

    const where: Record<string, unknown> = { status: "PUBLISHED" as const };
    if (categoryId) where.categoryId = categoryId;

    const products = await db.product.findMany({
      where,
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
        isFeatured: true,
        createdAt: true,
        category: { select: { id: true, name: true, slug: true } },
      },
      orderBy: { createdAt: "desc" },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });

    const hasMore = products.length > limit;
    const items = products.slice(0, limit);
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    return Response.json({
      products: items.map((p: typeof items[number]) => ({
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
        isFeatured: p.isFeatured,
        category: p.category,
        createdAt: formatDate(p.createdAt),
      })),
      nextCursor,
      hasMore,
    });
  } catch (error) {
    console.error("Mobile products error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
