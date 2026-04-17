import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function POST() {
  try {
    await requireAdmin();

    const now = new Date();
    const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const periodEnd = now;

    // Get all approved sellers
    const sellers = await db.seller.findMany({
      where: { status: "APPROVED" },
      include: {
        products: {
          select: { id: true },
        },
      },
    });

    const payouts = [];

    for (const seller of sellers) {
      const productIds = seller.products.map((p: { id: string }) => p.id);
      if (productIds.length === 0) continue;

      // Calculate revenue from completed orders in this period
      const orderItems = await db.orderItem.findMany({
        where: {
          productId: { in: productIds },
          order: {
            status: "COMPLETED",
            createdAt: { gte: periodStart, lte: periodEnd },
          },
        },
        select: { price: true, quantity: true },
      });

      const totalRevenue = orderItems.reduce((sum: number, item: { price: number; quantity: number }) => sum + item.price * item.quantity, 0);
      if (totalRevenue === 0) continue;

      const payoutAmount = Math.floor(totalRevenue * seller.commissionRate);

      // Check if payout already exists for this period
      const existingPayout = await db.sellerPayout.findFirst({
        where: {
          sellerId: seller.id,
          periodStart,
          periodEnd,
        },
      });

      if (existingPayout) continue;

      const payout = await db.sellerPayout.create({
        data: {
          sellerId: seller.id,
          amount: payoutAmount,
          periodStart,
          periodEnd,
          status: "pending",
        },
      });

      payouts.push(payout);
    }

    return Response.json({ payouts, count: payouts.length });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "Forbidden") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    console.error("Payout trigger error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
