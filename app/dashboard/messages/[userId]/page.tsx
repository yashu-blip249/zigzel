import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { MessageReplyForm } from "./reply-form";

export const dynamic = "force-dynamic";

interface MessageThreadPageProps {
  params: Promise<{ userId: string }>;
}

export default async function MessageThreadPage({ params }: MessageThreadPageProps) {
  const { userId: otherUserId } = await params;

  let session;
  try {
    session = await requireAuth();
  } catch {
    redirect("/login");
  }

  const currentUserId = session.user.id;

  const otherUser = await db.user.findUnique({
    where: { id: otherUserId },
    select: { id: true, name: true, email: true, image: true },
  });

  if (!otherUser) {
    redirect("/dashboard/messages");
  }

  // Mark unread messages from other user as read
  await db.message.updateMany({
    where: {
      senderId: otherUserId,
      receiverId: currentUserId,
      isRead: false,
    },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });

  const messages = await db.message.findMany({
    where: {
      OR: [
        { senderId: currentUserId, receiverId: otherUserId },
        { senderId: otherUserId, receiverId: currentUserId },
      ],
    },
    include: {
      sender: { select: { id: true, name: true, image: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="animate-fade-in flex flex-col h-[calc(100vh-6rem)]">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6 pb-4 border-b border-slate-200">
        <Link
          href="/dashboard/messages"
          className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-all"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
          {otherUser.image ? (
            <img src={otherUser.image} alt="" className="h-10 w-10 rounded-full object-cover" />
          ) : (
            <span className="text-sm font-bold text-slate-400">
              {(otherUser.name || otherUser.email).charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div>
          <p className="font-semibold text-slate-900">{otherUser.name || otherUser.email}</p>
          <p className="text-xs text-slate-400">{otherUser.email}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-6 pr-2">
        {messages.length === 0 ? (
          <div className="text-center py-12 text-slate-400 text-sm">
            No messages yet. Start the conversation below.
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.senderId === currentUserId;
            return (
              <div
                key={msg.id}
                className={`flex ${isMine ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                    isMine
                      ? "bg-slate-900 text-white"
                      : "bg-white border border-slate-200 text-slate-900"
                  }`}
                >
                  {msg.subject && (
                    <p className={`text-xs font-semibold mb-1 ${isMine ? "text-amber-400" : "text-amber-600"}`}>
                      {msg.subject}
                    </p>
                  )}
                  <p className="text-sm whitespace-pre-wrap">{msg.body}</p>
                  <p className={`text-xs mt-2 ${isMine ? "text-slate-400" : "text-slate-400"}`}>
                    {formatDate(msg.createdAt)}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Reply Form */}
      <MessageReplyForm otherUserId={otherUserId} />
    </div>
  );
}
