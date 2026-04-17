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
    const wishlist = await db.wishlist.findMany({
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
      orderBy: { createdAt: "desc" },
    });

    return Response.json({ wishlist });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Wishlist GET error:", error);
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

    const existing = await db.wishlist.findUnique({
      where: { userId_productId: { userId: session.user.id, productId } },
    });
    if (existing) {
      return Response.json({ error: "Product already in wishlist" }, { status: 409 });
    }

    const entry = await db.wishlist.create({
      data: { userId: session.user.id, productId },
    });

    return Response.json({ wishlist: entry }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Wishlist POST error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const parsed = productIdSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const { productId } = parsed.data;

    const existing = await db.wishlist.findUnique({
      where: { userId_productId: { userId: session.user.id, productId } },
    });
    if (!existing) {
      return Response.json({ error: "Product not in wishlist" }, { status: 404 });
    }

    await db.wishlist.delete({
      where: { userId_productId: { userId: session.user.id, productId } },
    });

    return Response.json({ success: true });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Wishlist DELETE error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
