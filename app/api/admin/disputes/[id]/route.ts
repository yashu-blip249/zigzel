import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const resolveDisputeSchema = z.object({
  status: z.enum(["resolved", "rejected"]),
  resolution: z.string().min(1).max(5000),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const parsed = resolveDisputeSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const dispute = await db.dispute.findUnique({
      where: { id },
      include: { order: true },
    });
    if (!dispute) {
      return Response.json({ error: "Dispute not found" }, { status: 404 });
    }
    if (dispute.status !== "open") {
      return Response.json({ error: "Dispute is already resolved or rejected" }, { status: 400 });
    }

    const { status, resolution } = parsed.data;

    const updated = await db.dispute.update({
      where: { id },
      data: {
        status,
        resolution,
        resolvedAt: new Date(),
      },
    });

    // If resolved (refund), update order status
    if (status === "resolved") {
      await db.order.update({
        where: { id: dispute.orderId },
        data: { status: "REFUNDED" },
      });
    } else {
      // Rejected - revert order from DISPUTED back to original
      await db.order.update({
        where: { id: dispute.orderId },
        data: { status: "COMPLETED" },
      });
    }

    return Response.json({ dispute: updated });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (error instanceof Error && error.message === "Forbidden") return Response.json({ error: "Forbidden" }, { status: 403 });
    console.error("Admin dispute PATCH error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
