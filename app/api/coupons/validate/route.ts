import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

const validateSchema = z.object({
  code: z.string().min(1).max(50),
  cartTotal: z.number().int().min(0),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const parsed = validateSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const { code, cartTotal } = parsed.data;

    const coupon = await db.coupon.findUnique({ where: { code: code.toUpperCase() } });
    if (!coupon) {
      return Response.json({ error: "Coupon not found" }, { status: 404 });
    }

    if (!coupon.isActive) {
      return Response.json({ error: "Coupon is no longer active" }, { status: 400 });
    }

    if (coupon.expiresAt && new Date() > coupon.expiresAt) {
      return Response.json({ error: "Coupon has expired" }, { status: 400 });
    }

    if (coupon.startsAt && new Date() < coupon.startsAt) {
      return Response.json({ error: "Coupon is not yet valid" }, { status: 400 });
    }

    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
      return Response.json({ error: "Coupon has reached maximum uses" }, { status: 400 });
    }

    if (coupon.minOrderAmount && cartTotal < coupon.minOrderAmount) {
      return Response.json({
        error: `Minimum order amount of ${coupon.minOrderAmount} not met`,
      }, { status: 400 });
    }

    // Check if user already used this coupon
    const userUsage = await db.couponUsage.findUnique({
      where: { couponId_userId: { couponId: coupon.id, userId: session.user.id } },
    });
    if (userUsage) {
      return Response.json({ error: "You have already used this coupon" }, { status: 400 });
    }

    // Calculate discount
    let discount: number;
    if (coupon.type === "percentage") {
      discount = Math.floor(cartTotal * (coupon.value / 100));
    } else {
      discount = Math.min(coupon.value, cartTotal);
    }

    return Response.json({
      valid: true,
      couponId: coupon.id,
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      discount,
      newTotal: cartTotal - discount,
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Coupon validate error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
