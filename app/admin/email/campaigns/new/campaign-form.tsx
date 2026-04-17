"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Send, FlaskConical } from "lucide-react";

export function CampaignForm() {
  const router = useRouter();
  const [subject, setSubject] = useState("");
  const [previewText, setPreviewText] = useState("");
  const [htmlContent, setHtmlContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const res = await fetch("/api/admin/email/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, previewText, htmlContent }),
    });
    if (res.ok) {
      router.push("/admin/email/campaigns");
    }
    setSaving(false);
  };

  const handleSendTest = async () => {
    setSendingTest(true);
    await fetch("/api/admin/email/campaigns/send-test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, previewText, htmlContent }),
    });
    setSendingTest(false);
    alert("Test email sent to admin.");
  };

  const handleSendAll = async () => {
    if (!confirm("Send this campaign to all confirmed subscribers?")) return;
    setSending(true);

    const saveRes = await fetch("/api/admin/email/campaigns", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subject,
        previewText,
        htmlContent,
        sendNow: true,
      }),
    });

    if (saveRes.ok) {
      router.push("/admin/email/campaigns");
    }
    setSending(false);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="subject">Subject Line</Label>
        <Input
          id="subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Your email subject"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="previewText">Preview Text</Label>
        <Input
          id="previewText"
          value={previewText}
          onChange={(e) => setPreviewText(e.target.value)}
          placeholder="Text shown in email previews..."
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="htmlContent">HTML Content</Label>
          <Textarea
            id="htmlContent"
            value={htmlContent}
            onChange={(e) => setHtmlContent(e.target.value)}
            rows={20}
            placeholder="<html>...</html>"
            className="font-mono text-sm"
          />
        </div>
        <div className="space-y-2">
          <Label>Preview</Label>
          <div className="rounded-lg border bg-white">
            <iframe
              srcDoc={htmlContent || "<p style='color:#999;padding:16px'>HTML preview will appear here...</p>"}
              title="Email preview"
              className="h-[480px] w-full rounded-lg"
              sandbox=""
            />
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <Button onClick={handleSave} variant="outline" disabled={saving}>
          {saving ? "Saving..." : "Save as Draft"}
        </Button>
        <Button
          onClick={handleSendTest}
          variant="outline"
          disabled={sendingTest || !subject || !htmlContent}
        >
          <FlaskConical className="mr-1 h-4 w-4" />
          {sendingTest ? "Sending..." : "Send Test"}
        </Button>
        <Button
          onClick={handleSendAll}
          disabled={sending || !subject || !htmlContent}
        >
          <Send className="mr-1 h-4 w-4" />
          {sending ? "Sending..." : "Send to All"}
        </Button>
      </div>
    </div>
  );
}
