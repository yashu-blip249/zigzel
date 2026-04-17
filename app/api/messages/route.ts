import { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAuth } from "@/lib/auth";

const sendMessageSchema = z.object({
  receiverId: z.string().min(1),
  subject: z.string().min(1).max(200),
  body: z.string().min(1).max(5000),
  orderId: z.string().optional(),
});

export async function GET() {
  try {
    const session = await requireAuth();
    const userId = session.user.id;

    // Get all messages where user is sender or receiver
    const messages = await db.message.findMany({
      where: {
        OR: [{ senderId: userId }, { receiverId: userId }],
      },
      include: {
        sender: { select: { id: true, name: true, image: true } },
        receiver: { select: { id: true, name: true, image: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    // Group by the other party
    const conversationsMap = new Map<
      string,
      {
        otherUser: { id: string; name: string | null; image: string | null };
        latestMessage: typeof messages[0];
        unreadCount: number;
      }
    >();

    for (const msg of messages) {
      const otherUserId = msg.senderId === userId ? msg.receiverId : msg.senderId;
      const otherUser = msg.senderId === userId ? msg.receiver : msg.sender;

      if (!conversationsMap.has(otherUserId)) {
        conversationsMap.set(otherUserId, {
          otherUser,
          latestMessage: msg,
          unreadCount: 0,
        });
      }

      if (!msg.isRead && msg.receiverId === userId) {
        const conv = conversationsMap.get(otherUserId)!;
        conv.unreadCount++;
      }
    }

    const conversations = Array.from(conversationsMap.values());

    return Response.json({ conversations });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Messages GET error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth();
    const body = await request.json();
    const parsed = sendMessageSchema.safeParse(body);
    if (!parsed.success) {
      return Response.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
    }

    const { receiverId, subject, body: messageBody, orderId } = parsed.data;

    if (receiverId === session.user.id) {
      return Response.json({ error: "Cannot message yourself" }, { status: 400 });
    }

    const receiver = await db.user.findUnique({ where: { id: receiverId } });
    if (!receiver) {
      return Response.json({ error: "Recipient not found" }, { status: 404 });
    }

    if (orderId) {
      const order = await db.order.findUnique({ where: { id: orderId } });
      if (!order) {
        return Response.json({ error: "Order not found" }, { status: 404 });
      }
    }

    const message = await db.message.create({
      data: {
        senderId: session.user.id,
        receiverId,
        subject,
        body: messageBody,
        orderId,
      },
      include: {
        sender: { select: { id: true, name: true, image: true } },
        receiver: { select: { id: true, name: true, image: true } },
      },
    });

    return Response.json({ message }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Unauthorized") {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Messages POST error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
