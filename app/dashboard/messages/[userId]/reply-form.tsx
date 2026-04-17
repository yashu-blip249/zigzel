"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Send } from "lucide-react";

export function MessageReplyForm({ otherUserId }: { otherUserId: string }) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;

    setLoading(true);
    try {
      await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          receiverId: otherUserId,
          subject: subject || "Re: Message",
          body: body.trim(),
        }),
      });
      setSubject("");
      setBody("");
      router.refresh();
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="premium-card rounded-2xl bg-white p-4 border-t-0">
      <Input
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        placeholder="Subject (optional)"
        className="mb-2"
      />
      <div className="flex gap-2">
        <Textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Type your message..."
          rows={2}
          className="flex-1 resize-none"
          required
        />
        <Button type="submit" variant="accent" size="icon" disabled={loading || !body.trim()} className="flex-shrink-0 self-end">
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}
