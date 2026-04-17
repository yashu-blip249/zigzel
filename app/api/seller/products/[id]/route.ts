import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireSeller } from "@/lib/auth";

const updateProductSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  shortDescription: z.string().min(10).max(300).optional(),
  description: z.any().optional(),
  price: z.number().int().min(100).optional(),
  compareAtPrice: z.number().int().min(100).nullable().optional(),
  previewImageKey: z.string().min(1).optional(),
  fileKey: z.string().min(1).optional(),
  fileName: z.string().min(1).optional(),
  fileSize: z.number().int().min(1).optional(),
  fileType: z.string().min(1).optional(),
  categoryId: z.string().min(1).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  tags: z.array(z.string()).optional(),
  metaTitle: z.string().max(100).optional(),
  metaDescription: z.string().max(300).optional(),
});

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { seller } = await requireSeller();
    const { id } = await params;

    const product = await db.product.findUnique({ where: { id } });
    if (!product) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }
    if (product.sellerId !== seller.id) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const parsed = updateProductSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const updated = await db.product.update({
      where: { id },
      data: parsed.data,
    });

    return Response.json({ product: updated });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message === "Unauthorized" || error.message === "Not an approved seller")) {
      return Response.json({ error: error.message }, { status: error.message === "Unauthorized" ? 401 : 403 });
    }
    console.error("Seller product update error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { seller } = await requireSeller();
    const { id } = await params;

    const product = await db.product.findUnique({ where: { id } });
    if (!product) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }
    if (product.sellerId !== seller.id) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    await db.product.delete({ where: { id } });
    return Response.json({ ok: true });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message === "Unauthorized" || error.message === "Not an approved seller")) {
      return Response.json({ error: error.message }, { status: error.message === "Unauthorized" ? 401 : 403 });
    }
    console.error("Seller product delete error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
