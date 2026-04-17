import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { formatPrice, formatDate } from "@/lib/utils";

const searchSchema = z.object({
  q: z.string().min(1).max(200),
  limit: z.coerce.number().int().min(1).max(30).optional().default(20),
  cursor: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const parsed = searchSchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
    if (!parsed.success) {
      return Response.json({ error: "q parameter is required" }, { status: 400 });
    }

    const { q, limit, cursor } = parsed.data;

    const products = await db.product.findMany({
      where: {
        status: "PUBLISHED",
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { shortDescription: { contains: q, mode: "insensitive" } },
        ],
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
        category: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });

    const hasMore = products.length > limit;
    const items = products.slice(0, limit);
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    // Log search asynchronously
    db.searchQuery.create({ data: { query: q, resultCount: items.length } }).catch(() => {});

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
        category: p.category,
        createdAt: formatDate(p.createdAt),
      })),
      nextCursor,
      hasMore,
    });
  } catch (error) {
    console.error("Mobile search error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
