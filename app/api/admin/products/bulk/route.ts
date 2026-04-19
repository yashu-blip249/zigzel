import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const { products } = await request.json();
    if (!Array.isArray(products) || products.length === 0) {
      return Response.json({ error: "Products array required" }, { status: 400 });
    }

    const created: string[] = [];
    const errors: { index: number; error: string }[] = [];

    for (let i = 0; i < products.length; i++) {
      const p = products[i];
      try {
        if (!p.title || !p.shortDescription || !p.price || !p.categorySlug) {
          errors.push({ index: i, error: "Missing required fields: title, shortDescription, price, categorySlug" });
          continue;
        }

        const category = await db.category.findUnique({ where: { slug: p.categorySlug } });
        if (!category) {
          errors.push({ index: i, error: `Category "${p.categorySlug}" not found` });
          continue;
        }

        let slug = slugify(p.title);
        const existing = await db.product.findUnique({ where: { slug } });
        if (existing) slug = `${slug}-${Date.now()}`;

        const priceInCents = Math.round(Number(p.price) * 100);
        const product = await db.product.create({
          data: {
            slug,
            title: p.title,
            shortDescription: p.shortDescription,
            description: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: p.shortDescription }] }] },
            price: priceInCents,
            compareAtPrice: p.compareAtPrice ? Math.round(Number(p.compareAtPrice) * 100) : null,
            previewImageKey: `products/${slug}/preview.webp`,
            fileKey: `products/${slug}/download.zip`,
            fileName: `${slug}.zip`,
            fileSize: 2097152,
            fileType: "application/zip",
            categoryId: category.id,
            status: p.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
            isFeatured: p.isFeatured === true || p.isFeatured === "true",
            tags: Array.isArray(p.tags) ? p.tags : (p.tags ? String(p.tags).split(",").map((t: string) => t.trim()) : []),
          },
        });
        created.push(product.id);
      } catch (e) {
        errors.push({ index: i, error: String(e) });
      }
    }

    return Response.json({ created: created.length, errors, ids: created }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin();
    const { productIds, status } = await request.json();
    if (!Array.isArray(productIds) || !["DRAFT", "PUBLISHED", "ARCHIVED"].includes(status)) {
      return Response.json({ error: "productIds array and valid status required" }, { status: 400 });
    }

    const result = await db.product.updateMany({
      where: { id: { in: productIds } },
      data: { status },
    });

    return Response.json({ updated: result.count });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await requireAdmin();
    const { productIds } = await request.json();
    if (!Array.isArray(productIds)) {
      return Response.json({ error: "productIds array required" }, { status: 400 });
    }

    const result = await db.product.deleteMany({
      where: { id: { in: productIds } },
    });

    return Response.json({ deleted: result.count });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
