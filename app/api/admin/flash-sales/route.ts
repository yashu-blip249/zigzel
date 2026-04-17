import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const createFlashSaleSchema = z.object({
  productId: z.string().min(1),
  salePrice: z.number().int().min(0),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  isActive: z.boolean().optional().default(true),
});

export async function GET(request: NextRequest) {
  try {
    await requireAdmin();
    const url = request.nextUrl;
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") || "20")));

    const [flashSales, total] = await Promise.all([
      db.flashSale.findMany({
        include: {
          product: { select: { id: true, title: true, slug: true, price: true } },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.flashSale.count(),
    ]);

    return Response.json({
      flashSales,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    console.error("Admin flash sales GET error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = createFlashSaleSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const data = parsed.data;

    const product = await db.product.findUnique({ where: { id: data.productId } });
    if (!product) {
      return Response.json({ error: "Product not found" }, { status: 404 });
    }

    const startsAt = new Date(data.startsAt);
    const endsAt = new Date(data.endsAt);

    if (endsAt <= startsAt) {
      return Response.json({ error: "End time must be after start time" }, { status: 400 });
    }

    if (data.salePrice >= product.price) {
      return Response.json({ error: "Sale price must be less than the product price" }, { status: 400 });
    }

    const flashSale = await db.flashSale.create({
      data: {
        productId: data.productId,
        salePrice: data.salePrice,
        startsAt,
        endsAt,
        isActive: data.isActive,
      },
      include: {
        product: { select: { id: true, title: true, slug: true, price: true } },
      },
    });

    return Response.json({ flashSale }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    console.error("Admin flash sales POST error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
