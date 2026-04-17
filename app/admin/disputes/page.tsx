"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ShieldAlert, Check, X, Calendar } from "lucide-react";

interface Dispute {
  id: string;
  orderId: string;
  userId: string;
  reason: string;
  description: string;
  status: string;
  resolution: string | null;
  createdAt: string;
  updatedAt: string;
  user: { name: string | null; email: string };
  order: { id: string; totalAmount: number };
}

function formatPrice(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric" }).format(new Date(d));
}

function statusBadge(status: string) {
  switch (status) {
    case "open":
      return <Badge variant="warning">Open</Badge>;
    case "resolved":
      return <Badge variant="default">Resolved</Badge>;
    case "rejected":
      return <Badge variant="destructive">Rejected</Badge>;
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

export default function AdminDisputesPage() {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [resolutions, setResolutions] = useState<Record<string, string>>({});
  const [processingId, setProcessingId] = useState<string | null>(null);

  async function loadDisputes() {
    try {
      const res = await fetch("/api/admin/disputes");
      if (res.ok) setDisputes(await res.json());
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDisputes();
  }, []);

  async function handleAction(id: string, action: "resolved" | "rejected") {
    setProcessingId(id);
    try {
      await fetch(`/api/admin/disputes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: action,
          resolution: resolutions[id] || "",
        }),
      });
      setResolutions((prev) => { const next = { ...prev }; delete next[id]; return next; });
      loadDisputes();
    } catch {
      // silently fail
    } finally {
      setProcessingId(null);
    }
  }

  const filtered =
    activeTab === "all"
      ? disputes
      : disputes.filter((d) => d.status === activeTab);

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Disputes</h1>
        <p className="text-sm text-slate-500 mt-1">Review and manage customer disputes</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="all">
            All ({disputes.length})
          </TabsTrigger>
          <TabsTrigger value="open">
            Open ({disputes.filter((d) => d.status === "open").length})
          </TabsTrigger>
          <TabsTrigger value="resolved">
            Resolved ({disputes.filter((d) => d.status === "resolved").length})
          </TabsTrigger>
          <TabsTrigger value="rejected">
            Rejected ({disputes.filter((d) => d.status === "rejected").length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab}>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="premium-card rounded-2xl bg-white p-6 animate-pulse">
                  <div className="h-4 bg-slate-200 rounded w-1/3 mb-3" />
                  <div className="h-3 bg-slate-100 rounded w-2/3" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 premium-card rounded-2xl bg-white">
              <div className="mx-auto h-16 w-16 rounded-2xl bg-slate-50 flex items-center justify-center mb-4">
                <ShieldAlert className="h-8 w-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">No disputes</h3>
              <p className="text-slate-500">No disputes match the current filter.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((dispute) => (
                <div key={dispute.id} className="premium-card rounded-2xl bg-white p-6">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-sm font-bold text-slate-900">
                          Order #{dispute.orderId.slice(0, 8)}...
                        </span>
                        {statusBadge(dispute.status)}
                        <span className="text-sm text-slate-500">
                          {formatPrice(dispute.order.totalAmount)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-500">
                        By: {dispute.user.name || dispute.user.email} ({dispute.user.email})
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-slate-400 flex-shrink-0">
                      <Calendar className="h-3 w-3" />
                      {formatDate(dispute.createdAt)}
                    </div>
                  </div>

                  <div className="rounded-lg bg-slate-50 p-4 mb-4">
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                      Reason: {dispute.reason.replace(/_/g, " ")}
                    </p>
                    <p className="text-sm text-slate-700">{dispute.description}</p>
                  </div>

                  {dispute.resolution && (
                    <div className="rounded-lg bg-emerald-50 p-4 mb-4">
                      <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider mb-1">Resolution</p>
                      <p className="text-sm text-emerald-800">{dispute.resolution}</p>
                    </div>
                  )}

                  {dispute.status === "open" && (
                    <div className="border-t border-slate-100 pt-4 mt-4">
                      <Textarea
                        value={resolutions[dispute.id] || ""}
                        onChange={(e) =>
                          setResolutions((prev) => ({ ...prev, [dispute.id]: e.target.value }))
                        }
                        placeholder="Enter resolution notes..."
                        rows={2}
                        className="mb-3"
                      />
                      <div className="flex gap-2">
                        <Button
                          variant="default"
                          size="sm"
                          onClick={() => handleAction(dispute.id, "resolved")}
                          disabled={processingId === dispute.id}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Resolve
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleAction(dispute.id, "rejected")}
                          disabled={processingId === dispute.id}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
