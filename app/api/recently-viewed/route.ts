import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

const productIdSchema = z.object({
  productId: z.string().min(1),
});

export async function GET() {
  try {
    const session = await requireAuth();

    const recentlyViewed = await db.recentlyViewed.findMany({
      where: { userId: session.user.id },
      include: {
        product: {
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
          },
        },
      },
      orderBy: { viewedAt: "desc" },
      take: 20,
    });

    return Response.json({ recentlyViewed });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Recently viewed GET error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const parsed = productIdSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const { productId } = parsed.data;

    const product = await db.product.findUnique({ where: { id: productId, status: "PUBLISHED" } });
    if (!product) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }

    // Upsert: update viewedAt if exists, create if not
    const entry = await db.recentlyViewed.upsert({
      where: {
        userId_productId: { userId: session.user.id, productId },
      },
      update: { viewedAt: new Date() },
      create: { userId: session.user.id, productId },
    });

    return Response.json({ recentlyViewed: entry }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Recently viewed POST error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
