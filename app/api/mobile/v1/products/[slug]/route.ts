import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { formatPrice, formatDate } from "@/lib/utils";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;

    const product = await db.product.findUnique({
      where: { slug, status: "PUBLISHED" },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        seller: { select: { id: true, storeName: true, storeSlug: true, avatarKey: true } },
        reviews: {
          where: { isVerified: true },
          select: {
            id: true,
            rating: true,
            title: true,
            body: true,
            createdAt: true,
            user: { select: { name: true, image: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });

    if (!product) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }

    return Response.json({
      id: product.id,
      slug: product.slug,
      title: product.title,
      shortDescription: product.shortDescription,
      description: product.description,
      price: formatPrice(product.price),
      priceRaw: product.price,
      compareAtPrice: product.compareAtPrice ? formatPrice(product.compareAtPrice) : null,
      imageUrl: product.previewImageKey,
      fileType: product.fileType,
      fileSize: product.fileSize,
      rating: product.averageRating,
      reviewCount: product.reviewCount,
      downloadCount: product.downloadCount,
      isFeatured: product.isFeatured,
      membersOnly: product.membersOnly,
      tags: product.tags,
      category: product.category,
      seller: product.seller,
      reviews: product.reviews.map((r: typeof product.reviews[number]) => ({
        id: r.id,
        rating: r.rating,
        title: r.title,
        body: r.body,
        author: r.user.name || "Anonymous",
        authorImage: r.user.image,
        createdAt: formatDate(r.createdAt),
      })),
      createdAt: formatDate(product.createdAt),
    });
  } catch (error) {
    console.error("Mobile product detail error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
