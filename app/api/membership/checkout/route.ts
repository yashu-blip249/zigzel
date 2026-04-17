import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { createSubscriptionCheckout } from "@/lib/stripe";
import { absoluteUrl } from "@/lib/utils";

const checkoutSchema = z.object({
  planId: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const plan = await db.membershipPlan.findUnique({
      where: { id: parsed.data.planId, isActive: true },
    });

    if (!plan) {
      return Response.json({ error: "Plan not found or inactive" }, { status: 404 });
    }

    // Check existing active membership
    const existingMembership = await db.membership.findFirst({
      where: {
        userId: session.user.id,
        status: { in: ["active", "trialing"] },
      },
    });

    if (existingMembership) {
      return Response.json({ error: "You already have an active membership" }, { status: 409 });
    }

    const stripeSession = await createSubscriptionCheckout({
      priceId: plan.stripePriceId,
      customerEmail: session.user.email!,
      successUrl: absoluteUrl("/dashboard/membership?success=true"),
      cancelUrl: absoluteUrl("/membership"),
      metadata: {
        userId: session.user.id,
        planId: plan.id,
      },
    });

    return Response.json({ url: stripeSession.url, sessionId: stripeSession.id });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Membership checkout error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
