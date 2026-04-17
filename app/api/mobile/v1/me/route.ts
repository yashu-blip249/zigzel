import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";
import { formatDate } from "@/lib/utils";

export async function GET() {
  try {
    const session = await requireAuth();

    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        referralCode: true,
        createdAt: true,
        _count: {
          select: {
            orders: true,
            reviews: true,
          },
        },
      },
    });

    if (!user) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    const membership = await db.membership.findFirst({
      where: { userId: user.id, status: { in: ["active", "trialing"] } },
      include: { plan: { select: { name: true, slug: true } } },
    });

    return Response.json({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      role: user.role,
      referralCode: user.referralCode,
      orderCount: user._count.orders,
      reviewCount: user._count.reviews,
      membership: membership
        ? {
            plan: membership.plan.name,
            status: membership.status,
            expiresAt: formatDate(membership.currentPeriodEnd),
          }
        : null,
      joinedAt: formatDate(user.createdAt),
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Mobile me error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
