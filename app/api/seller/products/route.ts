import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireSeller } from "@/lib/auth";
import { slugify } from "@/lib/utils";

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
  tags: z.array(z.string()).optional().default([]),
  metaTitle: z.string().max(100).optional(),
  metaDescription: z.string().max(300).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { seller } = await requireSeller();
    const url = request.nextUrl;
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(url.searchParams.get("limit") || "20")));
    const skip = (page - 1) * limit;

    const [products, total] = await Promise.all([
      db.product.findMany({
        where: { sellerId: seller.id },
        include: { category: { select: { id: true, name: true, slug: true } } },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      db.product.count({ where: { sellerId: seller.id } }),
    ]);

    return Response.json({
      products,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message === "Unauthorized" || error.message === "Not an approved seller")) {
      return Response.json({ error: error.message }, { status: error.message === "Unauthorized" ? 401 : 403 });
    }
    console.error("Seller products list error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { seller } = await requireSeller();
    const body = await request.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const data = parsed.data;
    let slug = slugify(data.title);
    const existing = await db.product.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now()}`;
    }

    const product = await db.product.create({
      data: {
        ...data,
        slug,
        sellerId: seller.id,
        status: "DRAFT",
      },
    });

    return Response.json({ product }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message === "Unauthorized" || error.message === "Not an approved seller")) {
      return Response.json({ error: error.message }, { status: error.message === "Unauthorized" ? 401 : 403 });
    }
    console.error("Seller product create error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
