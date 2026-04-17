import { redirect } from "next/navigation";
import { requireSeller } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, truncate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Mail, MessageSquare } from "lucide-react";
import { SellerMessageThread } from "./message-thread";

export const dynamic = "force-dynamic";

export default async function SellerMessagesPage() {
  let data;
  try {
    data = await requireSeller();
  } catch {
    redirect("/sell");
  }

  const userId = data.session.user.id;

  // Get all messages involving this seller
  const allMessages = await db.message.findMany({
    where: {
      OR: [{ senderId: userId }, { receiverId: userId }],
    },
    include: {
      sender: { select: { id: true, name: true, email: true, image: true } },
      receiver: { select: { id: true, name: true, email: true, image: true } },
      order: { select: { id: true, totalAmount: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  // Group into conversations by the other party
  const conversationMap = new Map<
    string,
    {
      otherUser: { id: string; name: string | null; email: string; image: string | null };
      messages: typeof allMessages;
      unreadCount: number;
      lastMessage: (typeof allMessages)[0];
      orderId: string | null;
    }
  >();

  for (const msg of allMessages) {
    const otherUser = msg.senderId === userId ? msg.receiver : msg.sender;
    const existing = conversationMap.get(otherUser.id);

    if (!existing) {
      conversationMap.set(otherUser.id, {
        otherUser,
        messages: [msg],
        unreadCount: msg.receiverId === userId && !msg.isRead ? 1 : 0,
        lastMessage: msg,
        orderId: msg.orderId,
      });
    } else {
      existing.messages.push(msg);
      if (msg.receiverId === userId && !msg.isRead) {
        existing.unreadCount++;
      }
    }
  }

  const conversations = Array.from(conversationMap.values());

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Messages</h1>
        <p className="text-sm text-slate-500 mt-1">
          Conversations with buyers about your products and orders
        </p>
      </div>

      {conversations.length === 0 ? (
        <div className="text-center py-20 premium-card rounded-2xl bg-white">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-slate-50 flex items-center justify-center mb-4">
            <Mail className="h-8 w-8 text-slate-300" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">No messages yet</h3>
          <p className="text-slate-500 max-w-md mx-auto">
            When buyers contact you about your products or orders, their messages will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {conversations.map(({ otherUser, lastMessage, unreadCount, orderId }) => (
            <SellerMessageThread
              key={otherUser.id}
              otherUser={otherUser}
              lastMessage={{
                subject: lastMessage.subject,
                body: lastMessage.body,
                createdAt: lastMessage.createdAt.toISOString(),
                isMine: lastMessage.senderId === userId,
              }}
              unreadCount={unreadCount}
              orderId={orderId}
              currentUserId={userId}
            />
          ))}
        </div>
      )}
    </div>
  );
}
