import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { createStripeConnectAccount, createStripeOnboardingLink } from "@/lib/stripe";
import { sendSellerApprovedEmail } from "@/lib/email";
import { slugify } from "@/lib/utils";
import { absoluteUrl } from "@/lib/utils";

export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await params;

    const application = await db.sellerApplication.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!application) {
      return Response.json({ error: "Application not found" }, { status: 404 });
    }

    if (application.status !== "pending") {
      return Response.json({ error: "Application already processed" }, { status: 409 });
    }

    // Create Stripe Connect account
    const stripeAccount = await createStripeConnectAccount(application.user.email);

    // Generate unique store slug
    let storeSlug = slugify(application.storeName);
    const existingSlug = await db.seller.findUnique({ where: { storeSlug } });
    if (existingSlug) {
      storeSlug = `${storeSlug}-${Date.now()}`;
    }

    // Create seller record
    const seller = await db.seller.create({
      data: {
        userId: application.userId,
        storeName: application.storeName,
        storeSlug,
        bio: application.bio,
        stripeAccountId: stripeAccount.id,
        status: "APPROVED",
      },
    });

    // Update application status
    await db.sellerApplication.update({
      where: { id },
      data: { status: "approved", reviewedAt: new Date() },
    });

    // Generate onboarding link
    const onboardingUrl = await createStripeOnboardingLink(
      stripeAccount.id,
      absoluteUrl("/seller/onboarding")
    );

    // Send approval email
    await sendSellerApprovedEmail(application.user.email, onboardingUrl);

    return Response.json({ seller, onboardingUrl });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "Forbidden") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Seller approve error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
