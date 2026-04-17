"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

interface SettingsFormProps {
  initialName: string;
  email: string;
  hasPushSubscription: boolean;
}

export function SettingsForm({
  initialName,
  email,
  hasPushSubscription,
}: SettingsFormProps) {
  const [name, setName] = useState(initialName);
  const [pushEnabled, setPushEnabled] = useState(hasPushSubscription);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);

    await fetch("/api/user/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });

    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handlePushToggle = async (checked: boolean) => {
    setPushEnabled(checked);

    if (checked) {
      if ("serviceWorker" in navigator && "PushManager" in window) {
        try {
          const registration = await navigator.serviceWorker.ready;
          const subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
          });
          await fetch("/api/push/subscribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(subscription),
          });
        } catch {
          setPushEnabled(false);
        }
      }
    } else {
      await fetch("/api/push/unsubscribe", { method: "POST" });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" value={email} disabled />
        <p className="text-xs text-gray-500">
          Email is managed by your authentication provider.
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
        />
      </div>

      <div className="flex items-center justify-between rounded-lg border p-4">
        <div>
          <p className="text-sm font-medium">Push Notifications</p>
          <p className="text-xs text-gray-500">
            Receive notifications about orders and updates.
          </p>
        </div>
        <Switch checked={pushEnabled} onCheckedChange={handlePushToggle} />
      </div>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </Button>
        {saved && (
          <p className="text-sm text-emerald-600">Settings saved.</p>
        )}
      </div>
    </form>
  );
}
