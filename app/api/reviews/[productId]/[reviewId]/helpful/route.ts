import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ productId: string; reviewId: string }> }
) {
  try {
    await requireAuth();
    const { productId, reviewId } = await params;

    const review = await db.review.findUnique({
      where: { id: reviewId },
    });

    if (!review) {
      return Response.json({ error: "Review not found" }, { status: 404 });
    }

    if (review.productId !== productId) {
      return Response.json({ error: "Review does not belong to this product" }, { status: 400 });
    }

    const updated = await db.review.update({
      where: { id: reviewId },
      data: { helpfulCount: { increment: 1 } },
    });

    return Response.json({ success: true, helpfulCount: updated.helpfulCount });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Review helpful error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
