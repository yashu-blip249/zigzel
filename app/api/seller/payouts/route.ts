import { db } from "@/lib/db";
import { requireSeller } from "@/lib/auth";

export async function GET() {
  try {
    const { seller } = await requireSeller();

    const payouts = await db.sellerPayout.findMany({
      where: { sellerId: seller.id },
      orderBy: { createdAt: "desc" },
    });

    return Response.json({ payouts });
  } catch (error: unknown) {
    if (error instanceof Error && (error.message === "Unauthorized" || error.message === "Not an approved seller")) {
      return Response.json({ error: error.message }, { status: error.message === "Unauthorized" ? 401 : 403 });
    }
    console.error("Seller payouts error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
