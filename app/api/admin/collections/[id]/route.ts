import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const updateCollectionSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  slug: z.string().min(2).max(200).regex(/^[a-z0-9-]+$/).optional(),
  description: z.string().max(2000).nullable().optional(),
  coverImage: z.string().nullable().optional(),
  isPublished: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  productIds: z.array(z.string()).optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const parsed = updateCollectionSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const existing = await db.collection.findUnique({ where: { id } });
    if (!existing) {
      return Response.json({ error: "Collection not found" }, { status: 404 });
    }

    const { productIds, ...data } = parsed.data;

    if (data.slug && data.slug !== existing.slug) {
      const duplicate = await db.collection.findUnique({ where: { slug: data.slug } });
      if (duplicate) {
        return Response.json({ error: "Collection slug already exists" }, { status: 409 });
      }
    }

    // If productIds provided, replace all items
    if (productIds !== undefined) {
      await db.collectionItem.deleteMany({ where: { collectionId: id } });
      if (productIds.length > 0) {
        await db.collectionItem.createMany({
          data: productIds.map((productId, index) => ({
            collectionId: id,
            productId,
            sortOrder: index,
          })),
        });
      }
    }

    const collection = await db.collection.update({
      where: { id },
      data,
      include: { items: { include: { product: { select: { id: true, title: true, slug: true } } } } },
    });

    return Response.json({ collection });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    console.error("Admin collection PATCH error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;

    const existing = await db.collection.findUnique({ where: { id } });
    if (!existing) {
      return Response.json({ error: "Collection not found" }, { status: 404 });
    }

    await db.collection.delete({ where: { id } });

    return Response.json({ success: true });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    console.error("Admin collection DELETE error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
