import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const updateCouponSchema = z.object({
  code: z.string().min(2).max(50).transform((v) => v.toUpperCase()).optional(),
  type: z.enum(["percentage", "fixed"]).optional(),
  value: z.number().int().min(1).optional(),
  minOrderAmount: z.number().int().min(0).nullable().optional(),
  maxUses: z.number().int().min(1).nullable().optional(),
  expiresAt: z.string().datetime().nullable().optional(),
  isActive: z.boolean().optional(),
  sellerId: z.string().nullable().optional(),
  productId: z.string().nullable().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const parsed = updateCouponSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const existing = await db.coupon.findUnique({ where: { id } });
    if (!existing) {
      return Response.json({ error: "Coupon not found" }, { status: 404 });
    }

    const data = parsed.data;

    if (data.code && data.code !== existing.code) {
      const duplicate = await db.coupon.findUnique({ where: { code: data.code } });
      if (duplicate) {
        return Response.json({ error: "Coupon code already exists" }, { status: 409 });
      }
    }

    if (data.type === "percentage" && (data.value ?? existing.value) > 100) {
      return Response.json({ error: "Percentage discount cannot exceed 100" }, { status: 400 });
    }

    const coupon = await db.coupon.update({
      where: { id },
      data: {
        ...data,
        expiresAt: data.expiresAt === null ? null : data.expiresAt ? new Date(data.expiresAt) : undefined,
      },
    });

    return Response.json({ coupon });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    console.error("Admin coupon PATCH error:", error);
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

    const existing = await db.coupon.findUnique({ where: { id } });
    if (!existing) {
      return Response.json({ error: "Coupon not found" }, { status: 404 });
    }

    await db.coupon.delete({ where: { id } });

    return Response.json({ success: true });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    console.error("Admin coupon DELETE error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
