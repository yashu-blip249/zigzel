import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { formatDate } from "@/lib/utils";

export async function GET(request: NextRequest) {
  try {
    const session = await requireAuth();
    const cursor = request.nextUrl.searchParams.get("cursor") || undefined;
    const limit = Math.min(20, Math.max(1, parseInt(request.nextUrl.searchParams.get("limit") || "10")));

    const tokens = await db.downloadToken.findMany({
      where: {
        order: { userId: session.user.id },
      },
      include: {
        order: { select: { id: true, createdAt: true } },
      },
      orderBy: { createdAt: "desc" },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });

    const hasMore = tokens.length > limit;
    const items = tokens.slice(0, limit);
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    // Fetch product info for each token
    const productIds = [...new Set(items.map((t: typeof items[number]) => t.productId))];
    const products = await db.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, title: true, slug: true, previewImageKey: true, fileType: true, fileSize: true },
    });
    type ProductInfo = typeof products[number];
    const productMap = new Map<string, ProductInfo>(products.map((p: ProductInfo) => [p.id, p]));

    return Response.json({
      downloads: items.map((t: typeof items[number]) => {
        const product = productMap.get(t.productId);
        return {
          id: t.id,
          token: t.token,
          productId: t.productId,
          productTitle: product?.title || "Unknown",
          productSlug: product?.slug || null,
          imageUrl: product?.previewImageKey || null,
          fileType: product?.fileType || null,
          fileSize: product?.fileSize || null,
          downloadsUsed: t.downloadCount,
          maxDownloads: t.maxDownloads,
          expired: t.expiresAt < new Date(),
          expiresAt: formatDate(t.expiresAt),
          createdAt: formatDate(t.createdAt),
        };
      }),
      nextCursor,
      hasMore,
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Mobile downloads error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
