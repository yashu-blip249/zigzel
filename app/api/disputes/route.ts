import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

const createDisputeSchema = z.object({
  orderId: z.string().min(1),
  reason: z.string().min(2).max(200),
  description: z.string().min(10).max(5000),
});

export async function GET() {
  try {
    const session = await requireAuth();

    const disputes = await db.dispute.findMany({
      where: { userId: session.user.id },
      include: {
        order: {
          select: {
            id: true,
            totalAmount: true,
            status: true,
            createdAt: true,
            items: { select: { title: true, price: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return Response.json({ disputes });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Disputes GET error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const parsed = createDisputeSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const { orderId, reason, description } = parsed.data;

    const order = await db.order.findUnique({ where: { id: orderId } });
    if (!order) {
      return Response.json({ error: "Order not found" }, { status: 404 });
    }
    if (order.userId !== session.user.id) {
      return Response.json({ error: "Order does not belong to you" }, { status: 403 });
    }

    const existingDispute = await db.dispute.findUnique({ where: { orderId } });
    if (existingDispute) {
      return Response.json({ error: "A dispute already exists for this order" }, { status: 409 });
    }

    const dispute = await db.dispute.create({
      data: {
        orderId,
        userId: session.user.id,
        reason,
        description,
      },
    });

    // Update order status
    await db.order.update({
      where: { id: orderId },
      data: { status: "DISPUTED" },
    });

    return Response.json({ dispute }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Disputes POST error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
