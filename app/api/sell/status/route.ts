import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await requireAuth();

    const application = await db.sellerApplication.findFirst({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    });

    const seller = await db.seller.findUnique({
      where: { userId: session.user.id },
      select: { id: true, status: true, storeName: true, storeSlug: true, stripeOnboardingComplete: true },
    });

    return Response.json({ application, seller });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Seller status error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
