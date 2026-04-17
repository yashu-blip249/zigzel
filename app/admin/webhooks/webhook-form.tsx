"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const ALL_EVENTS = [
  "order.created",
  "order.completed",
  "order.refunded",
  "product.created",
  "product.updated",
  "product.deleted",
  "seller.approved",
  "seller.suspended",
  "membership.created",
  "membership.cancelled",
  "payout.completed",
  "user.created",
];

function generateSecret(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "whsec_";
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

interface WebhookEndpoint {
  id: string;
  url: string;
  events: string[];
  isActive: boolean;
  failureCount: number;
  lastCalledAt: string | null;
  createdAt: string;
}

export function WebhookForm({
  endpoints: initialEndpoints,
}: {
  endpoints: WebhookEndpoint[];
}) {
  const [endpoints, setEndpoints] = useState(initialEndpoints);
  const [url, setUrl] = useState("");
  const [secret, setSecret] = useState(generateSecret());
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function toggleEvent(event: string) {
    setSelectedEvents((prev) =>
      prev.includes(event)
        ? prev.filter((e) => e !== event)
        : [...prev, event]
    );
  }

  function selectAll() {
    setSelectedEvents(
      selectedEvents.length === ALL_EVENTS.length ? [] : [...ALL_EVENTS]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!url || selectedEvents.length === 0) {
      setError("URL and at least one event are required.");
      return;
    }

    setSaving(true);
    setError("");

    try {
      const res = await fetch("/api/admin/webhooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, secret, events: selectedEvents }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create webhook");
      }

      const data = await res.json();
      setEndpoints((prev) => [data.endpoint, ...prev]);
      setUrl("");
      setSecret(generateSecret());
      setSelectedEvents([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this webhook endpoint?")) return;

    try {
      const res = await fetch(`/api/admin/webhooks/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setEndpoints((prev) => prev.filter((ep) => ep.id !== id));
      }
    } catch {
      // silently fail
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Add Webhook Endpoint</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="webhook-url">Endpoint URL</Label>
              <Input
                id="webhook-url"
                type="url"
                placeholder="https://example.com/webhook"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="webhook-secret">Signing Secret</Label>
              <div className="flex gap-2">
                <Input
                  id="webhook-secret"
                  value={secret}
                  readOnly
                  className="font-mono text-sm"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSecret(generateSecret())}
                >
                  Regenerate
                </Button>
              </div>
              <p className="text-xs text-gray-500">
                This secret is used to verify webhook signatures. Copy it now
                -- it cannot be retrieved later.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Events</Label>
                <button
                  type="button"
                  onClick={selectAll}
                  className="text-xs text-emerald-700 hover:underline"
                >
                  {selectedEvents.length === ALL_EVENTS.length
                    ? "Deselect all"
                    : "Select all"}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {ALL_EVENTS.map((event) => (
                  <label
                    key={event}
                    className="flex items-center gap-2 rounded-lg border p-2 text-sm cursor-pointer hover:bg-gray-50"
                  >
                    <input
                      type="checkbox"
                      checked={selectedEvents.includes(event)}
                      onChange={() => toggleEvent(event)}
                      className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    {event}
                  </label>
                ))}
              </div>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <Button type="submit" disabled={saving}>
              {saving ? "Creating..." : "Create Endpoint"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Webhook Endpoints</CardTitle>
        </CardHeader>
        <CardContent>
          {endpoints.length === 0 ? (
            <p className="text-sm text-gray-500">
              No webhook endpoints configured.
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-gray-500">
                  <th className="pb-3 font-medium">URL</th>
                  <th className="pb-3 font-medium text-center">Events</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium text-center">Failures</th>
                  <th className="pb-3 font-medium">Last Called</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {endpoints.map((ep) => (
                  <tr key={ep.id} className="border-b last:border-0">
                    <td className="py-3">
                      <a
                        href={`/admin/webhooks/${ep.id}`}
                        className="font-mono text-xs text-emerald-900 hover:underline break-all"
                      >
                        {ep.url}
                      </a>
                    </td>
                    <td className="py-3 text-center">{ep.events.length}</td>
                    <td className="py-3">
                      <Badge
                        variant={ep.isActive ? "default" : "destructive"}
                      >
                        {ep.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="py-3 text-center">{ep.failureCount}</td>
                    <td className="py-3 text-gray-600">
                      {ep.lastCalledAt ?? "Never"}
                    </td>
                    <td className="py-3 text-right">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(ep.id)}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
