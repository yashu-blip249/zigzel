import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await requireAuth();

    const affiliate = await db.affiliate.findUnique({
      where: { userId: session.user.id },
    });

    if (!affiliate) {
      return Response.json({ error: "Not an affiliate" }, { status: 404 });
    }

    const [recentClicks, recentConversions] = await Promise.all([
      db.affiliateClick.findMany({
        where: { affiliateId: affiliate.id },
        orderBy: { createdAt: "desc" },
        take: 20,
        select: { id: true, landed: true, converted: true, createdAt: true },
      }),
      db.affiliateConversion.findMany({
        where: { affiliateId: affiliate.id },
        orderBy: { createdAt: "desc" },
        take: 20,
        select: { id: true, commission: true, status: true, createdAt: true },
      }),
    ]);

    return Response.json({
      code: affiliate.code,
      totalClicks: affiliate.totalClicks,
      totalConversions: affiliate.totalConversions,
      totalEarnings: affiliate.totalEarnings,
      pendingPayout: affiliate.pendingPayout,
      commissionRate: affiliate.commissionRate,
      recentClicks,
      recentConversions,
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Affiliate stats error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
