import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const updateBundleSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  shortDescription: z.string().min(10).max(300).optional(),
  description: z.any().optional(),
  price: z.number().int().min(100).optional(),
  compareAtPrice: z.number().int().min(100).nullable().optional(),
  previewImageKey: z.string().min(1).optional(),
  isPublished: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  metaTitle: z.string().max(100).optional(),
  metaDescription: z.string().max(300).optional(),
  productIds: z.array(z.string()).min(1).optional(),
});

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;

    const bundle = await db.bundle.findUnique({ where: { id } });
    if (!bundle) {
      return Response.json({ error: "Bundle not found" }, { status: 404 });
    }

    const body = await request.json();
    const parsed = updateBundleSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const { productIds, ...data } = parsed.data;

    const updated = await db.bundle.update({
      where: { id },
      data,
    });

    if (productIds) {
      await db.bundleItem.deleteMany({ where: { bundleId: id } });
      await db.bundleItem.createMany({
        data: productIds.map((productId) => ({ bundleId: id, productId })),
      });
    }

    const result = await db.bundle.findUnique({
      where: { id },
      include: {
        items: {
          include: { product: { select: { id: true, title: true, slug: true } } },
        },
      },
    });

    return Response.json({ bundle: result });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "Forbidden") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Admin bundle update error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;

    const bundle = await db.bundle.findUnique({ where: { id } });
    if (!bundle) {
      return Response.json({ error: "Bundle not found" }, { status: 404 });
    }

    await db.bundle.delete({ where: { id } });
    return Response.json({ ok: true });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "Forbidden") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Admin bundle delete error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
