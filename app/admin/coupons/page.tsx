"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Ticket, Plus, Trash2 } from "lucide-react";

interface Coupon {
  id: string;
  code: string;
  type: string;
  value: number;
  minOrderAmount: number | null;
  maxUses: number | null;
  usedCount: number;
  isActive: boolean;
  startsAt: string;
  expiresAt: string | null;
  createdAt: string;
}

function formatPrice(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric" }).format(new Date(d));
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [code, setCode] = useState("");
  const [type, setType] = useState("percentage");
  const [value, setValue] = useState("");
  const [minOrder, setMinOrder] = useState("");
  const [maxUses, setMaxUses] = useState("");
  const [expiresAt, setExpiresAt] = useState("");

  async function loadCoupons() {
    try {
      const res = await fetch("/api/admin/coupons");
      if (res.ok) setCoupons(await res.json());
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCoupons();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.toUpperCase(),
          type,
          value: type === "percentage" ? parseInt(value) : Math.round(parseFloat(value) * 100),
          minOrderAmount: minOrder ? Math.round(parseFloat(minOrder) * 100) : null,
          maxUses: maxUses ? parseInt(maxUses) : null,
          expiresAt: expiresAt || null,
        }),
      });
      if (res.ok) {
        setShowForm(false);
        setCode("");
        setValue("");
        setMinOrder("");
        setMaxUses("");
        setExpiresAt("");
        loadCoupons();
      }
    } catch {
      // silently fail
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleCoupon(id: string, isActive: boolean) {
    try {
      await fetch(`/api/admin/coupons/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !isActive }),
      });
      loadCoupons();
    } catch {
      // silently fail
    }
  }

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Coupons</h1>
          <p className="text-sm text-slate-500 mt-1">Create and manage discount coupons</p>
        </div>
        <Button variant="accent" onClick={() => setShowForm(!showForm)}>
          <Plus className="h-4 w-4 mr-1.5" />
          New Coupon
        </Button>
      </div>

      {/* Create Form */}
      {showForm && (
        <div className="premium-card rounded-2xl bg-white p-6 mb-8 animate-fade-in">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Create Coupon</h2>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Code</Label>
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="SAVE20"
                className="mt-1.5 uppercase font-mono"
                required
              />
            </div>
            <div>
              <Label>Type</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage (%)</SelectItem>
                  <SelectItem value="fixed">Fixed Amount ($)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{type === "percentage" ? "Discount (%)" : "Discount ($)"}</Label>
              <Input
                type="number"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={type === "percentage" ? "20" : "10.00"}
                className="mt-1.5"
                required
              />
            </div>
            <div>
              <Label>Min Order Amount ($, optional)</Label>
              <Input
                type="number"
                step="0.01"
                value={minOrder}
                onChange={(e) => setMinOrder(e.target.value)}
                placeholder="50.00"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>Max Uses (optional)</Label>
              <Input
                type="number"
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
                placeholder="100"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>Expires At (optional)</Label>
              <Input
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="mt-1.5"
              />
            </div>
            <div className="md:col-span-2 flex gap-3">
              <Button type="submit" variant="accent" disabled={submitting}>
                {submitting ? "Creating..." : "Create Coupon"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="premium-card rounded-2xl bg-white p-6 animate-pulse">
          <div className="h-4 bg-slate-200 rounded w-1/3 mb-4" />
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 bg-slate-100 rounded-lg" />
            ))}
          </div>
        </div>
      ) : coupons.length === 0 ? (
        <div className="text-center py-20 premium-card rounded-2xl bg-white">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-slate-50 flex items-center justify-center mb-4">
            <Ticket className="h-8 w-8 text-slate-300" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">No coupons yet</h3>
          <p className="text-slate-500">Create your first discount coupon above.</p>
        </div>
      ) : (
        <div className="premium-card rounded-2xl bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Code</th>
                  <th className="text-left p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Type</th>
                  <th className="text-left p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Value</th>
                  <th className="text-left p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Uses</th>
                  <th className="text-left p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Status</th>
                  <th className="text-left p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Expires</th>
                  <th className="text-right p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {coupons.map((coupon) => (
                  <tr key={coupon.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 font-mono font-semibold text-slate-900">{coupon.code}</td>
                    <td className="p-4 text-slate-600 capitalize">{coupon.type}</td>
                    <td className="p-4 text-slate-900 font-medium">
                      {coupon.type === "percentage" ? `${coupon.value}%` : formatPrice(coupon.value)}
                    </td>
                    <td className="p-4 text-slate-600">
                      {coupon.usedCount}{coupon.maxUses ? ` / ${coupon.maxUses}` : ""}
                    </td>
                    <td className="p-4">
                      {coupon.isActive ? (
                        <Badge variant="default">Active</Badge>
                      ) : (
                        <Badge variant="secondary">Inactive</Badge>
                      )}
                    </td>
                    <td className="p-4 text-slate-500">
                      {coupon.expiresAt ? formatDate(coupon.expiresAt) : "Never"}
                    </td>
                    <td className="p-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleCoupon(coupon.id, coupon.isActive)}
                      >
                        {coupon.isActive ? "Deactivate" : "Activate"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
