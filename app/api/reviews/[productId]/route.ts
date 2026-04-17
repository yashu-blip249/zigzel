import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

const createReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().min(1).max(200).optional(),
  body: z.string().max(5000).optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const { productId } = await params;
    const url = request.nextUrl;
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(url.searchParams.get("limit") || "10")));
    const sort = url.searchParams.get("sort") || "newest";

    const product = await db.product.findUnique({ where: { id: productId } });
    if (!product) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }

    const orderBy =
      sort === "helpful"
        ? { helpfulCount: "desc" as const }
        : { createdAt: "desc" as const };

    const [reviews, total] = await Promise.all([
      db.review.findMany({
        where: { productId },
        include: {
          user: { select: { id: true, name: true, image: true } },
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.review.count({ where: { productId } }),
    ]);

    // Compute rating distribution
    const ratingDist = await db.review.groupBy({
      by: ["rating"],
      where: { productId },
      _count: { rating: true },
    });

    const distribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    for (const r of ratingDist) {
      distribution[r.rating] = r._count.rating;
    }

    return Response.json({
      reviews,
      averageRating: product.averageRating,
      reviewCount: product.reviewCount,
      distribution,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Reviews GET error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const session = await requireAuth();
    const { productId } = await params;
    const body = await request.json();
    const parsed = createReviewSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const product = await db.product.findUnique({ where: { id: productId, status: "PUBLISHED" } });
    if (!product) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }

    // Check for existing review
    const existingReview = await db.review.findUnique({
      where: { productId_userId: { productId, userId: session.user.id } },
    });
    if (existingReview) {
      return Response.json({ error: "You have already reviewed this product" }, { status: 409 });
    }

    // Check verified purchase
    const verifiedPurchase = await db.orderItem.findFirst({
      where: {
        productId,
        order: {
          userId: session.user.id,
          status: "COMPLETED",
        },
      },
    });

    const { rating, title, body: reviewBody } = parsed.data;

    const review = await db.review.create({
      data: {
        productId,
        userId: session.user.id,
        rating,
        title,
        body: reviewBody,
        isVerified: !!verifiedPurchase,
      },
      include: {
        user: { select: { id: true, name: true, image: true } },
      },
    });

    // Update product average rating and count
    const stats = await db.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await db.product.update({
      where: { id: productId },
      data: {
        averageRating: stats._avg.rating ?? 0,
        reviewCount: stats._count.rating,
      },
    });

    return Response.json({ review }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Reviews POST error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
