import { db } from "@/lib/db";

export async function recordAffiliateClick({
  affiliateCode,
  productId,
  ipAddress,
  userAgent,
  referrer,
  landed,
}: {
  affiliateCode: string;
  productId?: string;
  ipAddress?: string;
  userAgent?: string;
  referrer?: string;
  landed: string;
}) {
  const affiliate = await db.affiliate.findUnique({
    where: { code: affiliateCode, status: "active" },
  });

  if (!affiliate) return null;

  const click = await db.affiliateClick.create({
    data: {
      affiliateId: affiliate.id,
      productId,
      ipAddress,
      userAgent,
      referrer,
      landed,
    },
  });

  await db.affiliate.update({
    where: { id: affiliate.id },
    data: { totalClicks: { increment: 1 } },
  });

  return click;
}

export async function createAffiliateConversion(orderId: string, affiliateId: string, orderTotal: number) {
  const affiliate = await db.affiliate.findUnique({
    where: { id: affiliateId },
  });

  if (!affiliate) return null;

  const commission = Math.floor(orderTotal * affiliate.commissionRate);

  const conversion = await db.affiliateConversion.create({
    data: {
      affiliateId: affiliate.id,
      orderId,
      commission,
      status: "pending",
    },
  });

  await db.affiliate.update({
    where: { id: affiliate.id },
    data: {
      totalConversions: { increment: 1 },
      totalEarnings: { increment: commission },
      pendingPayout: { increment: commission },
    },
  });

  return conversion;
}

export function calculateCommission(amount: number, rate: number): number {
  return Math.floor(amount * rate);
}
