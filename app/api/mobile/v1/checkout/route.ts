import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { createCheckoutSession } from "@/lib/stripe";
import { absoluteUrl } from "@/lib/utils";

const checkoutSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      type: z.enum(["product", "bundle"]),
    })
  ).min(1).max(20),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const { items } = parsed.data;
    const productIds = items.filter((i) => i.type === "product").map((i) => i.id);
    const bundleIds = items.filter((i) => i.type === "bundle").map((i) => i.id);

    const [products, bundles] = await Promise.all([
      productIds.length > 0
        ? db.product.findMany({ where: { id: { in: productIds }, status: "PUBLISHED" } })
        : [],
      bundleIds.length > 0
        ? db.bundle.findMany({ where: { id: { in: bundleIds }, isPublished: true } })
        : [],
    ]);

    if (products.length !== productIds.length || bundles.length !== bundleIds.length) {
      return Response.json({ error: "One or more items unavailable" }, { status: 400 });
    }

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

    const stripeSession = await createCheckoutSession({
      lineItems,
      customerEmail: session.user.email!,
      metadata: {
        productIds: JSON.stringify(productIds),
        bundleIds: JSON.stringify(bundleIds),
        email: session.user.email!,
        source: "mobile",
      },
      successUrl: absoluteUrl("/order/success?session_id={CHECKOUT_SESSION_ID}"),
      cancelUrl: absoluteUrl("/cart"),
    });

    return Response.json({ url: stripeSession.url, sessionId: stripeSession.id });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Mobile checkout error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
