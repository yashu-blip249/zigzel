"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Trash2, Plus, ExternalLink } from "lucide-react";
import Link from "next/link";

const ALL_EVENTS = [
  "order.created",
  "order.completed",
  "order.refunded",
  "product.created",
  "product.updated",
  "user.created",
  "membership.created",
  "membership.cancelled",
  "download.completed",
  "review.created",
];

interface Endpoint {
  id: string;
  url: string;
  secret: string;
  events: string[];
  isActive: boolean;
  failureCount: number;
  lastCalledAt: string | null;
  deliveryCount: number;
  createdAt: string;
}

export function WebhookManager({
  endpoints: initialEndpoints,
}: {
  endpoints: Endpoint[];
}) {
  const router = useRouter();
  const [endpoints, setEndpoints] = useState(initialEndpoints);
  const [showForm, setShowForm] = useState(false);
  const [url, setUrl] = useState("");
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleToggleEvent = (event: string) => {
    setSelectedEvents((prev) =>
      prev.includes(event)
        ? prev.filter((e) => e !== event)
        : [...prev, event]
    );
  };

  const handleCreate = async () => {
    if (!url || selectedEvents.length === 0) return;
    setSaving(true);

    const res = await fetch("/api/admin/webhooks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, events: selectedEvents }),
    });

    if (res.ok) {
      const data = await res.json();
      setEndpoints((prev) => [
        {
          id: data.id,
          url: data.url,
          secret: data.secret,
          events: data.events,
          isActive: true,
          failureCount: 0,
          lastCalledAt: null,
          deliveryCount: 0,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setUrl("");
      setSelectedEvents([]);
      setShowForm(false);
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this webhook endpoint?")) return;
    setDeletingId(id);
    const res = await fetch(`/api/admin/webhooks/${id}`, { method: "DELETE" });
    if (res.ok) {
      setEndpoints((prev) => prev.filter((e) => e.id !== id));
    }
    setDeletingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-1 h-4 w-4" />
          {showForm ? "Cancel" : "Add Endpoint"}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>New Webhook Endpoint</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>URL</Label>
              <Input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://your-server.com/webhook"
                type="url"
              />
            </div>
            <div className="space-y-2">
              <Label>Events</Label>
              <div className="grid gap-2 sm:grid-cols-2">
                {ALL_EVENTS.map((event) => (
                  <label
                    key={event}
                    className="flex items-center gap-2 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={selectedEvents.includes(event)}
                      onChange={() => handleToggleEvent(event)}
                      className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    {event}
                  </label>
                ))}
              </div>
            </div>
            <p className="text-xs text-gray-500">
              A signing secret will be auto-generated.
            </p>
            <Button onClick={handleCreate} disabled={saving}>
              {saving ? "Creating..." : "Create Endpoint"}
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {endpoints.map((ep) => (
          <Card key={ep.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-sm">{ep.url}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Secret: {ep.secret.slice(0, 8)}...&nbsp; &middot;&nbsp;
                    {ep.deliveryCount} deliveries&nbsp; &middot;&nbsp;
                    {ep.failureCount} failures
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={ep.isActive ? "default" : "secondary"}
                  >
                    {ep.isActive ? "Active" : "Inactive"}
                  </Badge>
                  <Link href={`/admin/webhooks/${ep.id}`}>
                    <Button variant="outline" size="sm">
                      <ExternalLink className="h-3 w-3" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(ep.id)}
                    disabled={deletingId === ep.id}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1">
                {ep.events.map((event) => (
                  <Badge key={event} variant="outline" className="text-xs">
                    {event}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
        {endpoints.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-gray-500">No webhook endpoints configured.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
