"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertTriangle, Plus, ShieldAlert, Calendar, FileText } from "lucide-react";

interface Dispute {
  id: string;
  orderId: string;
  reason: string;
  description: string;
  status: string;
  resolution: string | null;
  createdAt: string;
  updatedAt: string;
  order: { id: string; totalAmount: number; createdAt: string };
}

interface Order {
  id: string;
  totalAmount: number;
  status: string;
  createdAt: string;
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

function formatPrice(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric" }).format(new Date(d));
}

export default function DisputesPage() {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function loadData() {
    try {
      const [disputesRes, ordersRes] = await Promise.all([
        fetch("/api/disputes"),
        fetch("/api/orders?status=COMPLETED"),
      ]);
      if (disputesRes.ok) {
        setDisputes(await disputesRes.json());
      }
      if (ordersRes.ok) {
        const allOrders = await ordersRes.json();
        setOrders(Array.isArray(allOrders) ? allOrders : allOrders.orders || []);
      }
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!selectedOrderId || !reason || !description) {
      setError("Please fill all fields.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/disputes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: selectedOrderId, reason, description }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Failed to open dispute");
      }
      setOpen(false);
      setSelectedOrderId("");
      setReason("");
      setDescription("");
      loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Disputes</h1>
          <p className="text-sm text-slate-500 mt-1">Manage your order disputes</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="accent">
              <Plus className="h-4 w-4 mr-1.5" />
              Open Dispute
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Open a Dispute</DialogTitle>
              <DialogDescription>
                Select an order and describe your issue. Our team will review it promptly.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div>
                <Label>Order</Label>
                <Select value={selectedOrderId} onValueChange={setSelectedOrderId}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="Select an order" />
                  </SelectTrigger>
                  <SelectContent>
                    {orders.map((order) => (
                      <SelectItem key={order.id} value={order.id}>
                        {order.id.slice(0, 8)}... - {formatPrice(order.totalAmount)} ({formatDate(order.createdAt)})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Reason</Label>
                <Select value={reason} onValueChange={setReason}>
                  <SelectTrigger className="mt-1.5">
                    <SelectValue placeholder="Select a reason" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="not_as_described">Not as described</SelectItem>
                    <SelectItem value="download_issue">Download issue</SelectItem>
                    <SelectItem value="quality_issue">Quality issue</SelectItem>
                    <SelectItem value="unauthorized_charge">Unauthorized charge</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Description</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your issue in detail..."
                  rows={4}
                  className="mt-1.5"
                  required
                />
              </div>
              {error && (
                <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
              )}
              <Button type="submit" variant="accent" className="w-full" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Dispute"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="premium-card rounded-2xl bg-white p-6 animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-1/3 mb-3" />
              <div className="h-3 bg-slate-100 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : disputes.length === 0 ? (
        <div className="text-center py-20 premium-card rounded-2xl bg-white">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-slate-50 flex items-center justify-center mb-4">
            <ShieldAlert className="h-8 w-8 text-slate-300" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            No disputes
          </h3>
          <p className="text-slate-500 max-w-md mx-auto">
            You haven&apos;t opened any disputes. If you have an issue with an order, you can open one above.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {disputes.map((dispute) => (
            <div key={dispute.id} className="premium-card rounded-2xl bg-white p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <AlertTriangle className="h-4 w-4 text-amber-500" />
                    <span className="text-sm font-semibold text-slate-900">
                      Order #{dispute.orderId.slice(0, 8)}...
                    </span>
                    {statusBadge(dispute.status)}
                  </div>
                  <p className="text-sm text-slate-600 font-medium mb-1">
                    Reason: {dispute.reason.replace(/_/g, " ")}
                  </p>
                  <p className="text-sm text-slate-500">{dispute.description}</p>
                  {dispute.resolution && (
                    <div className="mt-3 rounded-lg bg-slate-50 p-3">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Resolution</p>
                      <p className="text-sm text-slate-700">{dispute.resolution}</p>
                    </div>
                  )}
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="flex items-center gap-1 text-xs text-slate-400">
                    <Calendar className="h-3 w-3" />
                    <span>{formatDate(dispute.createdAt)}</span>
                  </div>
                  {dispute.updatedAt !== dispute.createdAt && (
                    <div className="flex items-center gap-1 text-xs text-slate-400 mt-1">
                      <FileText className="h-3 w-3" />
                      <span>Updated {formatDate(dispute.updatedAt)}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
