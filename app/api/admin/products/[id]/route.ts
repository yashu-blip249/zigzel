import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { sendWebhook } from "@/lib/webhooks";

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
  isFeatured: z.boolean().optional(),
  membersOnly: z.boolean().optional(),
  tags: z.array(z.string()).optional(),
  metaTitle: z.string().max(100).optional(),
  metaDescription: z.string().max(300).optional(),
});

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;

    const product = await db.product.findUnique({ where: { id } });
    if (!product) return Response.json({ error: "Product not found" }, { status: 404 });

    const body = await request.json();
    const parsed = updateProductSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const updated = await db.product.update({ where: { id }, data: parsed.data });

    if (parsed.data.status === "PUBLISHED" && product.status !== "PUBLISHED") {
      await sendWebhook("product.published", { productId: updated.id, title: updated.title });
    } else {
      await sendWebhook("product.updated", { productId: updated.id, title: updated.title });
    }

    return Response.json({ product: updated });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    console.error("Admin product update error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;

    const product = await db.product.findUnique({ where: { id } });
    if (!product) return Response.json({ error: "Product not found" }, { status: 404 });

    await db.product.delete({ where: { id } });
    await sendWebhook("product.deleted", { productId: id, title: product.title });

    return Response.json({ ok: true });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    console.error("Admin product delete error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
