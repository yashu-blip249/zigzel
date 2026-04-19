import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { parse } from "csv-parse/sync";

export async function POST(request: Request) {
  try {
    await requireAdmin();

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    if (!file) return Response.json({ error: "CSV file required" }, { status: 400 });

    const text = await file.text();
    const records = parse(text, { columns: true, skip_empty_lines: true, trim: true }) as Record<string, string>[];

    const imported: string[] = [];
    const errors: { row: number; error: string }[] = [];

    for (let i = 0; i < records.length; i++) {
      const r = records[i];
      try {
        if (!r.title || !r.shortDescription || !r.price || !r.categorySlug) {
          errors.push({ row: i + 2, error: "Missing required fields" });
          continue;
        }

        const category = await db.category.findUnique({ where: { slug: r.categorySlug } });
        if (!category) {
          errors.push({ row: i + 2, error: `Category "${r.categorySlug}" not found` });
          continue;
        }

        let slug = slugify(r.title);
        const existing = await db.product.findUnique({ where: { slug } });
        if (existing) slug = `${slug}-${Date.now()}`;

        const product = await db.product.create({
          data: {
            slug,
            title: r.title,
            shortDescription: r.shortDescription,
            description: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: r.shortDescription }] }] },
            price: Math.round(Number(r.price) * 100),
            compareAtPrice: r.compareAtPrice ? Math.round(Number(r.compareAtPrice) * 100) : null,
            previewImageKey: `products/${slug}/preview.webp`,
            fileKey: `products/${slug}/download.zip`,
            fileName: `${slug}.zip`,
            fileSize: 2097152,
            fileType: "application/zip",
            categoryId: category.id,
            status: r.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT",
            isFeatured: r.isFeatured === "true",
            tags: r.tags ? String(r.tags).split(",").map((t: string) => t.trim()).filter(Boolean) : [],
          },
        });
        imported.push(product.id);
      } catch (e) {
        errors.push({ row: i + 2, error: String(e) });
      }
    }

    return Response.json({ imported: imported.length, errors, ids: imported }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
