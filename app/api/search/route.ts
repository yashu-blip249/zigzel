import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getOptionalSession } from "@/lib/auth";

const searchSchema = z.object({
  q: z.string().min(1).max(200),
  limit: z.coerce.number().int().min(1).max(50).optional().default(20),
});

export async function GET(request: NextRequest) {
  try {
    const params = Object.fromEntries(request.nextUrl.searchParams);
    const parsed = searchSchema.safeParse(params);
    if (!parsed.success) {
      return Response.json({ error: "Invalid query parameters", details: parsed.error.flatten() }, { status: 400 });
    }

    const { q, limit } = parsed.data;
    const session = await getOptionalSession();

    const products = await db.product.findMany({
      where: {
        status: "PUBLISHED",
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { shortDescription: { contains: q, mode: "insensitive" } },
          { tags: { hasSome: [q.toLowerCase()] } },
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
        category: { select: { id: true, name: true, slug: true } },
      },
      take: limit,
      orderBy: { createdAt: "desc" },
    });

    await db.searchQuery.create({
      data: {
        query: q,
        resultCount: products.length,
        userId: session?.user?.id ?? null,
      },
    });

    return Response.json({ products, total: products.length });
  } catch (error) {
    console.error("Search error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
