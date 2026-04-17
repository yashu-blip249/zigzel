import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireSeller } from "@/lib/auth";

const createSellerCouponSchema = z.object({
  code: z.string().min(2).max(50).transform((v) => v.toUpperCase()),
  type: z.enum(["percentage", "fixed"]),
  value: z.number().int().min(1),
  minOrderAmount: z.number().int().min(0).optional(),
  maxUses: z.number().int().min(1).optional(),
  expiresAt: z.string().datetime().optional(),
  productId: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { seller } = await requireSeller();
    const url = request.nextUrl;
    const page = Math.max(1, parseInt(url.searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") || "20")));

    const [coupons, total] = await Promise.all([
      db.coupon.findMany({
        where: { sellerId: seller.id },
        include: { _count: { select: { usages: true } } },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.coupon.count({ where: { sellerId: seller.id } }),
    ]);

    return Response.json({
      coupons,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message === "Unauthorized" || error.message === "Not an approved seller")) {
      return Response.json({ error: error.message }, { status: error.message === "Unauthorized" ? 401 : 403 });
    }
    console.error("Seller coupons GET error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { seller } = await requireSeller();
    const body = await request.json();
    const parsed = createSellerCouponSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const data = parsed.data;

    const existing = await db.coupon.findUnique({ where: { code: data.code } });
    if (existing) {
      return Response.json({ error: "Coupon code already exists" }, { status: 409 });
    }

    if (data.type === "percentage" && data.value > 100) {
      return Response.json({ error: "Percentage discount cannot exceed 100" }, { status: 400 });
    }

    // If productId provided, verify it belongs to this seller
    if (data.productId) {
      const product = await db.product.findUnique({ where: { id: data.productId } });
      if (!product || product.sellerId !== seller.id) {
        return Response.json({ error: "Product not found or does not belong to you" }, { status: 400 });
      }
    }

    const coupon = await db.coupon.create({
      data: {
        code: data.code,
        type: data.type,
        value: data.value,
        minOrderAmount: data.minOrderAmount,
        maxUses: data.maxUses,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : undefined,
        sellerId: seller.id,
        productId: data.productId,
      },
    });

    return Response.json({ coupon }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message === "Unauthorized" || error.message === "Not an approved seller")) {
      return Response.json({ error: error.message }, { status: error.message === "Unauthorized" ? 401 : 403 });
    }
    console.error("Seller coupons POST error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
