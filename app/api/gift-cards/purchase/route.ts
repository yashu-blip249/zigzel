import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

const purchaseSchema = z.object({
  amount: z.number().int().min(500).max(50000), // $5 - $500 in cents
  recipientEmail: z.string().email(),
  message: z.string().max(500).optional(),
});

function generateGiftCardCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 16; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  // Format as XXXX-XXXX-XXXX-XXXX
  return `${code.slice(0, 4)}-${code.slice(4, 8)}-${code.slice(8, 12)}-${code.slice(12, 16)}`;
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const parsed = purchaseSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const { amount, recipientEmail, message } = parsed.data;

    // Generate unique code with retry
    let code: string;
    let attempts = 0;
    do {
      code = generateGiftCardCode();
      const existing = await db.giftCard.findUnique({ where: { code } });
      if (!existing) break;
      attempts++;
    } while (attempts < 10);

    if (attempts >= 10) {
      return Response.json({ error: "Failed to generate unique code" }, { status: 500 });
    }

    const giftCard = await db.giftCard.create({
      data: {
        code,
        initialAmount: amount,
        balance: amount,
        purchasedBy: session.user.id,
        recipientEmail,
        message,
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
      },
    });

    return Response.json({
      giftCard: {
        id: giftCard.id,
        code: giftCard.code,
        amount: giftCard.initialAmount,
        recipientEmail: giftCard.recipientEmail,
        expiresAt: giftCard.expiresAt,
      },
    }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Gift card purchase error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
