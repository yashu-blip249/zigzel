import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { createCheckoutSession } from "@/lib/stripe";
import { absoluteUrl } from "@/lib/utils";
import { cookies } from "next/headers";
import { auth } from "@/lib/auth";

const itemSchema = z.object({
  id: z.string(),
  type: z.enum(["product", "bundle"]),
});

const checkoutSchema = z.object({
  items: z.array(itemSchema).min(1).max(20),
  email: z.string().email(),
  couponCode: z.string().max(50).optional(),
  giftCardCode: z.string().max(50).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const { items, email, couponCode, giftCardCode } = parsed.data;

    const productIds = items.filter((i) => i.type === "product").map((i) => i.id);
    const bundleIds = items.filter((i) => i.type === "bundle").map((i) => i.id);

    const [products, bundles] = await Promise.all([
      productIds.length > 0
        ? db.product.findMany({ where: { id: { in: productIds }, status: "PUBLISHED" } })
        : Promise.resolve([]),
      bundleIds.length > 0
        ? db.bundle.findMany({
            where: { id: { in: bundleIds }, isPublished: true },
            include: { items: { include: { product: true } } },
          })
        : Promise.resolve([]),
    ]);

    if (products.length !== productIds.length) {
      return Response.json({ error: "One or more products not found or unavailable" }, { status: 400 });
    }
    if (bundles.length !== bundleIds.length) {
      return Response.json({ error: "One or more bundles not found or unavailable" }, { status: 400 });
    }

    // Calculate subtotal
    const productTotal = products.reduce((sum: number, p: { price: number }) => sum + p.price, 0);
    const bundleTotal = bundles.reduce((sum: number, b: { price: number }) => sum + b.price, 0);
    let total = productTotal + bundleTotal;
    let couponDiscount = 0;
    let giftCardDeduction = 0;
    let couponId: string | undefined;
    let giftCardId: string | undefined;

    // Get session for coupon/gift card validation
    const session = await auth();
    const userId = session?.user?.id;

    // Validate coupon
    if (couponCode) {
      const coupon = await db.coupon.findUnique({ where: { code: couponCode.toUpperCase() } });
      if (!coupon) {
        return Response.json({ error: "Invalid coupon code" }, { status: 400 });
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
      if (coupon.minOrderAmount && total < coupon.minOrderAmount) {
        return Response.json({ error: "Minimum order amount not met for coupon" }, { status: 400 });
      }

      if (userId) {
        const userUsage = await db.couponUsage.findUnique({
          where: { couponId_userId: { couponId: coupon.id, userId } },
        });
        if (userUsage) {
          return Response.json({ error: "You have already used this coupon" }, { status: 400 });
        }
      }

      if (coupon.type === "percentage") {
        couponDiscount = Math.floor(total * (coupon.value / 100));
      } else {
        couponDiscount = Math.min(coupon.value, total);
      }

      couponId = coupon.id;
      total -= couponDiscount;
    }

    // Validate gift card
    if (giftCardCode) {
      const giftCard = await db.giftCard.findUnique({ where: { code: giftCardCode.toUpperCase() } });
      if (!giftCard) {
        return Response.json({ error: "Invalid gift card code" }, { status: 400 });
      }
      if (!giftCard.isActive) {
        return Response.json({ error: "Gift card is no longer active" }, { status: 400 });
      }
      if (giftCard.balance <= 0) {
        return Response.json({ error: "Gift card has no remaining balance" }, { status: 400 });
      }
      if (giftCard.expiresAt && new Date() > giftCard.expiresAt) {
        return Response.json({ error: "Gift card has expired" }, { status: 400 });
      }

      giftCardDeduction = Math.min(giftCard.balance, total);
      giftCardId = giftCard.id;
      total -= giftCardDeduction;
    }

    // Ensure total doesn't go negative
    total = Math.max(0, total);

    const lineItems = [
      ...products.map((p: { title: string; price: number }) => ({
        price_data: {
          currency: "usd",
          product_data: { name: p.title },
          unit_amount: p.price,
        },
        quantity: 1,
      })),
      ...bundles.map((b: { title: string; price: number }) => ({
        price_data: {
          currency: "usd",
          product_data: { name: b.title },
          unit_amount: b.price,
        },
        quantity: 1,
      })),
    ];

    // Add discount as a negative line item if applicable
    const totalDiscount = couponDiscount + giftCardDeduction;
    if (totalDiscount > 0) {
      lineItems.push({
        price_data: {
          currency: "usd",
          product_data: { name: "Discount" },
          unit_amount: -totalDiscount,
        },
        quantity: 1,
      });
    }

    const metadata: Record<string, string> = {
      productIds: JSON.stringify(productIds),
      bundleIds: JSON.stringify(bundleIds),
      email,
    };

    if (couponId) {
      metadata.couponId = couponId;
      metadata.couponDiscount = String(couponDiscount);
    }
    if (giftCardId) {
      metadata.giftCardId = giftCardId;
      metadata.giftCardDeduction = String(giftCardDeduction);
    }

    // Check for affiliate cookie
    const cookieStore = await cookies();
    const affiliateCode = cookieStore.get("aff_ref")?.value;
    if (affiliateCode) {
      const affiliate = await db.affiliate.findUnique({
        where: { code: affiliateCode, status: "active" },
      });
      if (affiliate) {
        metadata.affiliateId = affiliate.id;
      }
    }

    const stripeSession = await createCheckoutSession({
      lineItems,
      customerEmail: email,
      metadata,
      successUrl: absoluteUrl("/order/success?session_id={CHECKOUT_SESSION_ID}"),
      cancelUrl: absoluteUrl("/cart"),
    });

    // After successful checkout session creation, record coupon usage and deduct gift card
    // Note: Actual usage recording should happen in the webhook on payment success,
    // but we increment counters here optimistically. The webhook handler should
    // handle the final order creation using metadata.couponId and metadata.giftCardId.
    if (couponId && userId) {
      await db.$transaction([
        db.coupon.update({
          where: { id: couponId },
          data: { usedCount: { increment: 1 } },
        }),
        db.couponUsage.create({
          data: {
            couponId,
            userId,
            orderId: stripeSession.id, // Will be replaced with actual orderId in webhook
            discount: couponDiscount,
          },
        }),
      ]);
    }

    if (giftCardId) {
      await db.giftCard.update({
        where: { id: giftCardId },
        data: {
          balance: { decrement: giftCardDeduction },
        },
      });
    }

    return Response.json({ url: stripeSession.url, sessionId: stripeSession.id });
  } catch (error) {
    console.error("Checkout error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
