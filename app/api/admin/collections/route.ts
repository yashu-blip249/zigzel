import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const createCollectionSchema = z.object({
  title: z.string().min(2).max(200),
  slug: z.string().min(2).max(200).regex(/^[a-z0-9-]+$/),
  description: z.string().max(2000).optional(),
  coverImage: z.string().optional(),
  isPublished: z.boolean().optional().default(false),
  sortOrder: z.number().int().optional().default(0),
  productIds: z.array(z.string()).optional().default([]),
});

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const url = request.nextUrl;
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") || "20")));

    const [collections, total] = await Promise.all([
      db.collection.findMany({
        include: { _count: { select: { items: true } } },
        orderBy: { sortOrder: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.collection.count(),
    ]);

    return Response.json({
      collections,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    console.error("Admin collections GET error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = createCollectionSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const { productIds, ...data } = parsed.data;

    const existing = await db.collection.findUnique({ where: { slug: data.slug } });
    if (existing) {
      return Response.json({ error: "Collection slug already exists" }, { status: 409 });
    }

    const collection = await db.collection.create({
      data: {
        ...data,
        items: productIds.length > 0
          ? {
              create: productIds.map((productId, index) => ({
                productId,
                sortOrder: index,
              })),
            }
          : undefined,
      },
      include: { items: true },
    });

    return Response.json({ collection }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    console.error("Admin collections POST error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
