import { redirect } from "next/navigation";
import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, truncate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Mail } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  let session;
  try {
    session = await requireAuth();
  } catch {
    redirect("/login");
  }

  const userId = session.user.id;

  // Get all messages involving this user
  const allMessages = await db.message.findMany({
    where: {
      OR: [{ senderId: userId }, { receiverId: userId }],
    },
    include: {
      sender: { select: { id: true, name: true, email: true, image: true } },
      receiver: { select: { id: true, name: true, email: true, image: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  // Group into conversations by the other party
  const conversationMap = new Map<
    string,
    {
      otherUser: { id: string; name: string | null; email: string; image: string | null };
      lastMessage: { subject: string; body: string; createdAt: Date; isRead: boolean; senderId: string };
      unreadCount: number;
    }
  >();

  for (const msg of allMessages) {
    const otherUser = msg.senderId === userId ? msg.receiver : msg.sender;
    const existing = conversationMap.get(otherUser.id);

    if (!existing) {
      conversationMap.set(otherUser.id, {
        otherUser,
        lastMessage: {
          subject: msg.subject,
          body: msg.body,
          createdAt: msg.createdAt,
          isRead: msg.isRead,
          senderId: msg.senderId,
        },
        unreadCount: msg.receiverId === userId && !msg.isRead ? 1 : 0,
      });
    } else {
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
          {conversations.length} {conversations.length === 1 ? "conversation" : "conversations"}
        </p>
      </div>

      {conversations.length === 0 ? (
        <div className="text-center py-20 premium-card rounded-2xl bg-white">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-slate-50 flex items-center justify-center mb-4">
            <Mail className="h-8 w-8 text-slate-300" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            No messages yet
          </h3>
          <p className="text-slate-500 max-w-md mx-auto">
            When you communicate with sellers or buyers, your conversations will appear here.
          </p>
        </div>
      ) : (
        <div className="premium-card rounded-2xl bg-white overflow-hidden divide-y divide-slate-100">
          {conversations.map(({ otherUser, lastMessage, unreadCount }) => (
            <Link
              key={otherUser.id}
              href={`/dashboard/messages/${otherUser.id}`}
              className="flex items-center gap-4 p-5 hover:bg-slate-50/50 transition-colors"
            >
              <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                {otherUser.image ? (
                  <img src={otherUser.image} alt="" className="h-10 w-10 rounded-full object-cover" />
                ) : (
                  <span className="text-sm font-bold text-slate-400">
                    {(otherUser.name || otherUser.email).charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className={`text-sm font-semibold truncate ${unreadCount > 0 ? "text-slate-900" : "text-slate-700"}`}>
                    {otherUser.name || otherUser.email}
                  </p>
                  <span className="text-xs text-slate-400 flex-shrink-0">
                    {formatDate(lastMessage.createdAt)}
                  </span>
                </div>
                <p className={`text-sm truncate ${unreadCount > 0 ? "font-medium text-slate-700" : "text-slate-500"}`}>
                  {lastMessage.subject}
                </p>
                <p className="text-xs text-slate-400 truncate mt-0.5">
                  {lastMessage.senderId === userId ? "You: " : ""}
                  {truncate(lastMessage.body, 80)}
                </p>
              </div>
              {unreadCount > 0 && (
                <Badge variant="accent" className="flex-shrink-0">
                  {unreadCount}
                </Badge>
              )}
              <MessageSquare className="h-4 w-4 text-slate-300 flex-shrink-0" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
