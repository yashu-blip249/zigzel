import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const checkSchema = z.object({
  code: z.string().min(1),
  referredUserId: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = checkSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const { code, referredUserId } = parsed.data;

    // Find the user who owns this referral code
    const referrer = await db.user.findFirst({
      where: { referralCode: code },
      select: { id: true, name: true },
    });

    if (!referrer) {
      return Response.json({ valid: false, error: "Invalid referral code" }, { status: 404 });
    }

    // If a referredUserId is provided, apply the referral
    if (referredUserId) {
      if (referrer.id === referredUserId) {
        return Response.json({ valid: false, error: "Cannot refer yourself" }, { status: 400 });
      }

      // Check if the referred user already has a referral
      const existingReferral = await db.referral.findFirst({
        where: { referredId: referredUserId },
      });

      if (existingReferral) {
        return Response.json({ valid: false, error: "User already referred" }, { status: 409 });
      }

      const creditAmount = 500; // $5.00 in cents

      const referral = await db.referral.create({
        data: {
          referrerId: referrer.id,
          referredId: referredUserId,
          code,
          credit: creditAmount,
          status: "converted",
          convertedAt: new Date(),
        },
      });

      // Give store credit to both users
      await Promise.all([
        db.storeCredit.create({
          data: {
            userId: referrer.id,
            amount: creditAmount,
            reason: "Referral bonus",
            expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
          },
        }),
        db.storeCredit.create({
          data: {
            userId: referredUserId,
            amount: creditAmount,
            reason: "Welcome referral credit",
            expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
          },
        }),
      ]);

      return Response.json({ valid: true, applied: true, referral });
    }

    return Response.json({ valid: true, referrerName: referrer.name });
  } catch (error) {
    console.error("Referral check error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
