import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await params;

    const follow = await db.sellerFollow.findUnique({
      where: { userId_sellerId: { userId: session.user.id, sellerId: id } },
    });

    return Response.json({ following: !!follow });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Seller follow GET error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await params;

    const seller = await db.seller.findUnique({ where: { id, status: "APPROVED" } });
    if (!seller) {
      return Response.json({ error: "Seller not found" }, { status: 404 });
    }

    if (seller.userId === session.user.id) {
      return Response.json({ error: "Cannot follow yourself" }, { status: 400 });
    }

    const existing = await db.sellerFollow.findUnique({
      where: { userId_sellerId: { userId: session.user.id, sellerId: id } },
    });

    if (existing) {
      await db.sellerFollow.delete({
        where: { userId_sellerId: { userId: session.user.id, sellerId: id } },
      });
      return Response.json({ following: false, message: "Unfollowed" });
    }

    await db.sellerFollow.create({
      data: { userId: session.user.id, sellerId: id },
    });

    return Response.json({ following: true, message: "Followed" }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Seller follow POST error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
