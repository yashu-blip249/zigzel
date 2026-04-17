import { NextRequest } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const code = request.nextUrl.searchParams.get("code");
    if (!code) {
      return Response.json({ error: "Code parameter is required" }, { status: 400 });
    }

    const giftCard = await db.giftCard.findUnique({
      where: { code: code.toUpperCase() },
    });
    if (!giftCard) {
      return Response.json({ error: "Gift card not found" }, { status: 404 });
    }

    return Response.json({
      code: giftCard.code,
      balance: giftCard.balance,
      initialAmount: giftCard.initialAmount,
      isActive: giftCard.isActive,
      expiresAt: giftCard.expiresAt,
      isExpired: giftCard.expiresAt ? new Date() > giftCard.expiresAt : false,
      isRedeemed: !!giftCard.redeemedAt,
    });
  } catch (error) {
    console.error("Gift card balance error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
