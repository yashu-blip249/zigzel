"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, ChevronDown, ChevronUp, Send } from "lucide-react";

interface SellerMessageThreadProps {
  otherUser: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
  };
  lastMessage: {
    subject: string;
    body: string;
    createdAt: string;
    isMine: boolean;
  };
  unreadCount: number;
  orderId: string | null;
  currentUserId: string;
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(d));
}

function truncate(str: string, length: number) {
  return str.length <= length ? str : str.slice(0, length) + "...";
}

export function SellerMessageThread({
  otherUser,
  lastMessage,
  unreadCount,
  orderId,
  currentUserId,
}: SellerMessageThreadProps) {
  const [expanded, setExpanded] = useState(false);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const router = useRouter();

  async function handleReply(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;

    setSending(true);
    try {
      await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          receiverId: otherUser.id,
          subject: subject || "Re: " + lastMessage.subject,
          body: body.trim(),
          orderId,
        }),
      });
      setSubject("");
      setBody("");
      setExpanded(false);
      router.refresh();
    } catch {
      // silently fail
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="premium-card rounded-2xl bg-white overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-4 p-5 hover:bg-slate-50/50 transition-colors text-left"
      >
        <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
          {otherUser.image ? (
            <img
              src={otherUser.image}
              alt=""
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <span className="text-sm font-bold text-slate-400">
              {(otherUser.name || otherUser.email).charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p
              className={`text-sm font-semibold truncate ${
                unreadCount > 0 ? "text-slate-900" : "text-slate-700"
              }`}
            >
              {otherUser.name || otherUser.email}
            </p>
            <span className="text-xs text-slate-400 flex-shrink-0">
              {formatDate(lastMessage.createdAt)}
            </span>
          </div>
          <p
            className={`text-sm truncate ${
              unreadCount > 0
                ? "font-medium text-slate-700"
                : "text-slate-500"
            }`}
          >
            {lastMessage.subject}
          </p>
          <p className="text-xs text-slate-400 truncate mt-0.5">
            {lastMessage.isMine ? "You: " : ""}
            {truncate(lastMessage.body, 80)}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {unreadCount > 0 && (
            <Badge variant="accent">{unreadCount}</Badge>
          )}
          {orderId && (
            <Badge variant="outline" className="text-xs">
              Order
            </Badge>
          )}
          {expanded ? (
            <ChevronUp className="h-4 w-4 text-slate-300" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-300" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="border-t border-slate-100 p-5 animate-fade-in">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
            Reply to {otherUser.name || otherUser.email}
          </p>
          <form onSubmit={handleReply} className="space-y-3">
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject (optional)"
            />
            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Type your reply..."
              rows={3}
              required
            />
            <Button
              type="submit"
              variant="accent"
              size="sm"
              disabled={sending || !body.trim()}
            >
              {sending ? "Sending..." : (
                <>
                  <Send className="h-4 w-4 mr-1" />
                  Send Reply
                </>
              )}
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
