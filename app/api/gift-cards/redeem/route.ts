import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

const redeemSchema = z.object({
  code: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const parsed = redeemSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const { code } = parsed.data;

    const giftCard = await db.giftCard.findUnique({ where: { code: code.toUpperCase() } });
    if (!giftCard) {
      return Response.json({ error: "Gift card not found" }, { status: 404 });
    }

    if (!giftCard.isActive) {
      return Response.json({ error: "Gift card is no longer active" }, { status: 400 });
    }

    if (giftCard.balance <= 0) {
      return Response.json({ error: "Gift card has no remaining balance" }, { status: 400 });
    }

    if (giftCard.redeemedAt) {
      return Response.json({ error: "Gift card has already been redeemed" }, { status: 400 });
    }

    if (giftCard.expiresAt && new Date() > giftCard.expiresAt) {
      return Response.json({ error: "Gift card has expired" }, { status: 400 });
    }

    // Add balance as store credit and mark gift card as redeemed
    await db.$transaction([
      db.storeCredit.create({
        data: {
          userId: session.user.id,
          amount: giftCard.balance,
          reason: `Gift card redeemed: ${giftCard.code}`,
        },
      }),
      db.giftCard.update({
        where: { id: giftCard.id },
        data: {
          balance: 0,
          isActive: false,
          redeemedAt: new Date(),
        },
      }),
    ]);

    return Response.json({
      success: true,
      creditAdded: giftCard.balance,
      message: `$${(giftCard.balance / 100).toFixed(2)} added to your store credit`,
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Gift card redeem error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
