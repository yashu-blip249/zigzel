import { NextRequest } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const seller = await db.seller.findUnique({
      where: { id, status: "APPROVED" },
      select: {
        id: true,
        storeName: true,
        storeSlug: true,
        bio: true,
        avatarKey: true,
        bannerKey: true,
        websiteUrl: true,
        createdAt: true,
        _count: {
          select: { followers: true },
        },
      },
    });

    if (!seller) {
      return Response.json({ error: "Seller not found" }, { status: 404 });
    }

    const products = await db.product.findMany({
      where: { sellerId: id, status: "PUBLISHED" },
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
      take: 50,
    });

    // Compute average seller rating from product reviews
    const ratingStats = await db.review.aggregate({
      where: {
        product: { sellerId: id },
      },
      _avg: { rating: true },
      _count: { rating: true },
    });

    return Response.json({
      seller: {
        ...seller,
        followerCount: seller._count.followers,
        averageRating: ratingStats._avg.rating ?? 0,
        totalReviews: ratingStats._count.rating,
      },
      products,
    });
  } catch (error) {
    console.error("Seller profile GET error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
