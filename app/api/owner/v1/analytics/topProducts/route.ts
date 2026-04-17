import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { validateOwnerApiKey, unauthorizedResponse } from "@/lib/owner-auth";

export async function GET(request: NextRequest) {
  if (!validateOwnerApiKey(request)) return unauthorizedResponse();

  try {
    const limit = Math.min(50, Math.max(1, parseInt(request.nextUrl.searchParams.get("limit") || "10")));

    const products = await db.product.findMany({
      where: { status: "PUBLISHED" },
      select: {
        id: true,
        title: true,
        slug: true,
        price: true,
        downloadCount: true,
        averageRating: true,
        reviewCount: true,
        _count: { select: { orderItems: true } },
      },
      orderBy: { downloadCount: "desc" },
      take: limit,
    });

    const topProducts = products.map((p: typeof products[number]) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      price: p.price,
      sales: p._count.orderItems,
      revenue: p._count.orderItems * p.price,
      downloads: p.downloadCount,
      averageRating: p.averageRating,
      reviewCount: p.reviewCount,
    }));

    return Response.json({ products: topProducts });
  } catch (error) {
    console.error("Top products analytics error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
