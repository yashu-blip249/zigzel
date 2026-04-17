import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/utils";

const createBundleSchema = z.object({
  title: z.string().min(2).max(200),
  shortDescription: z.string().min(10).max(300),
  description: z.any(),
  price: z.number().int().min(100),
  compareAtPrice: z.number().int().min(100).optional(),
  previewImageKey: z.string().min(1),
  isPublished: z.boolean().optional().default(false),
  isFeatured: z.boolean().optional().default(false),
  metaTitle: z.string().max(100).optional(),
  metaDescription: z.string().max(300).optional(),
  productIds: z.array(z.string()).min(1),
});

export async function GET() {
  try {
    await requireAdmin();

    const bundles = await db.bundle.findMany({
      include: {
        items: {
          include: {
            product: { select: { id: true, title: true, slug: true, price: true } },
          },
        },
        _count: { select: { orderItems: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return Response.json({ bundles });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "Forbidden") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Admin bundles list error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = createBundleSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const { productIds, ...data } = parsed.data;

    let slug = slugify(data.title);
    const existing = await db.bundle.findUnique({ where: { slug } });
    if (existing) {
      slug = `${slug}-${Date.now()}`;
    }

    const bundle = await db.bundle.create({
      data: {
        ...data,
        slug,
        items: {
          create: productIds.map((productId) => ({ productId })),
        },
      },
      include: {
        items: {
          include: { product: { select: { id: true, title: true, slug: true } } },
        },
      },
    });

    return Response.json({ bundle }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "Forbidden") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Admin bundle create error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
