import { NextRequest } from "next/server";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/db";
import { sendOrderConfirmation, sendDunningEmail } from "@/lib/email";
import { sendWebhook } from "@/lib/webhooks";
import { createAffiliateConversion } from "@/lib/affiliates";
import { generateCode } from "@/lib/utils";
import Stripe from "stripe";

export async function POST(request: NextRequest) {
  const body = await request.text();
  const sig = request.headers.get("stripe-signature");

  if (!sig) {
    return Response.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    console.error("Stripe signature verification failed:", err);
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;

        if (session.mode === "payment") {
          await handleCheckoutCompleted(session);
        }
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionUpsert(subscription);
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionDeleted(subscription);
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        if (invoice.customer_email) {
          await sendDunningEmail(invoice.customer_email);
        }
        break;
      }
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error("Webhook processing error:", error);
    return Response.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const metadata = session.metadata ?? {};
  const email = metadata.email || session.customer_email || "";
  const productIds: string[] = JSON.parse(metadata.productIds || "[]");
  const bundleIds: string[] = JSON.parse(metadata.bundleIds || "[]");

  // Find or identify user
  let user = await db.user.findUnique({ where: { email } });
  if (!user) {
    user = await db.user.create({ data: { email } });
  }

  // Load items
  const [products, bundles] = await Promise.all([
    productIds.length > 0 ? db.product.findMany({ where: { id: { in: productIds } } }) : [],
    bundleIds.length > 0
      ? db.bundle.findMany({ where: { id: { in: bundleIds } }, include: { items: { include: { product: true } } } })
      : [],
  ]);

  const totalAmount = session.amount_total ?? 0;

  // Create order
  const order = await db.order.create({
    data: {
      userId: user.id,
      email,
      totalAmount,
      status: "COMPLETED",
      stripeSessionId: session.id,
      stripePaymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : null,
      affiliateId: metadata.affiliateId || null,
      items: {
        create: [
          ...products.map((p: { id: string; title: string; price: number }) => ({
            productId: p.id,
            title: p.title,
            price: p.price,
            quantity: 1,
          })),
          ...bundles.map((b: { id: string; title: string; price: number }) => ({
            bundleId: b.id,
            title: b.title,
            price: b.price,
            quantity: 1,
          })),
        ],
      },
    },
  });

  // Create download tokens for all products (including those in bundles)
  const allProductIds = [
    ...productIds,
    ...bundles.flatMap((b: { items: { productId: string }[] }) => b.items.map((bi: { productId: string }) => bi.productId)),
  ];
  const uniqueProductIds = [...new Set(allProductIds)];

  for (const productId of uniqueProductIds) {
    await db.downloadToken.create({
      data: {
        orderId: order.id,
        productId,
        token: generateCode(32),
        maxDownloads: 5,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      },
    });

    await db.product.update({
      where: { id: productId },
      data: { downloadCount: { increment: 1 } },
    });
  }

  // Handle affiliate conversion
  if (metadata.affiliateId) {
    await createAffiliateConversion(order.id, metadata.affiliateId, totalAmount);
  }

  // Send order confirmation email
  await sendOrderConfirmation(email, order.id, totalAmount);

  // Fire webhook
  await sendWebhook("order.completed", {
    orderId: order.id,
    email,
    totalAmount,
    productIds: uniqueProductIds,
  });
}

async function handleSubscriptionUpsert(subscription: Stripe.Subscription) {
  const priceId = subscription.items.data[0]?.price?.id;
  if (!priceId) return;

  const plan = await db.membershipPlan.findUnique({ where: { stripePriceId: priceId } });
  if (!plan) return;

  const customerEmail =
    typeof subscription.customer === "string"
      ? (await stripe.customers.retrieve(subscription.customer) as Stripe.Customer).email
      : null;

  if (!customerEmail) return;

  const user = await db.user.findUnique({ where: { email: customerEmail } });
  if (!user) return;

  await db.membership.upsert({
    where: { stripeSubscriptionId: subscription.id },
    create: {
      userId: user.id,
      planId: plan.id,
      stripeSubscriptionId: subscription.id,
      status: subscription.status,
      currentPeriodStart: new Date((subscription as unknown as { current_period_start: number }).current_period_start * 1000),
      currentPeriodEnd: new Date((subscription as unknown as { current_period_end: number }).current_period_end * 1000),
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
    },
    update: {
      status: subscription.status,
      currentPeriodStart: new Date((subscription as unknown as { current_period_start: number }).current_period_start * 1000),
      currentPeriodEnd: new Date((subscription as unknown as { current_period_end: number }).current_period_end * 1000),
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
    },
  });
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  await db.membership.update({
    where: { stripeSubscriptionId: subscription.id },
    data: { status: "canceled" },
  }).catch(() => {
    // Membership may not exist
  });
}
