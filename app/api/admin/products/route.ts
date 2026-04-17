import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { sendWebhook } from "@/lib/webhooks";

const createProductSchema = z.object({
  title: z.string().min(2).max(200),
  shortDescription: z.string().min(10).max(300),
  description: z.any(),
  price: z.number().int().min(100),
  compareAtPrice: z.number().int().min(100).optional(),
  previewImageKey: z.string().min(1),
  fileKey: z.string().min(1),
  fileName: z.string().min(1),
  fileSize: z.number().int().min(1),
  fileType: z.string().min(1),
  categoryId: z.string().min(1),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional().default("DRAFT"),
  isFeatured: z.boolean().optional().default(false),
  membersOnly: z.boolean().optional().default(false),
  tags: z.array(z.string()).optional().default([]),
  metaTitle: z.string().max(100).optional(),
  metaDescription: z.string().max(300).optional(),
});

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const url = request.nextUrl;
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") || "20")));
    const status = url.searchParams.get("status") || undefined;

    const where = status ? { status: status as "DRAFT" | "PUBLISHED" | "ARCHIVED" } : {};

    const [products, total] = await Promise.all([
      db.product.findMany({
        where,
        include: {
          category: { select: { id: true, name: true } },
          seller: { select: { id: true, storeName: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.product.count({ where }),
    ]);

    return Response.json({
      products,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    console.error("Admin products list error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    let slug = slugify(parsed.data.title);
    const existing = await db.product.findUnique({ where: { slug } });
    if (existing) slug = `${slug}-${Date.now()}`;

    const product = await db.product.create({
      data: { ...parsed.data, slug },
    });

    await sendWebhook("product.created", { productId: product.id, title: product.title });

    return Response.json({ product }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    console.error("Admin product create error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
