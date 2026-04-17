"use client";

import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Gift, CreditCard } from "lucide-react";

interface GiftCard {
  id: string;
  code: string;
  initialAmount: number;
  balance: number;
  purchasedBy: string | null;
  recipientEmail: string | null;
  message: string | null;
  isActive: boolean;
  redeemedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
}

function formatPrice(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric" }).format(new Date(d));
}

export default function AdminGiftCardsPage() {
  const [giftCards, setGiftCards] = useState<GiftCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/gift-cards");
        if (res.ok) setGiftCards(await res.json());
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const totalValue = giftCards.reduce((sum, gc) => sum + gc.initialAmount, 0);
  const totalBalance = giftCards.reduce((sum, gc) => sum + gc.balance, 0);

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Gift Cards</h1>
        <p className="text-sm text-slate-500 mt-1">View all gift cards across the platform</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="premium-card rounded-2xl bg-white p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Total Cards</p>
          <p className="text-2xl font-bold text-slate-900">{giftCards.length}</p>
        </div>
        <div className="premium-card rounded-2xl bg-white p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Total Value</p>
          <p className="text-2xl font-bold text-slate-900">{formatPrice(totalValue)}</p>
        </div>
        <div className="premium-card rounded-2xl bg-white p-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Outstanding Balance</p>
          <p className="text-2xl font-bold text-amber-600">{formatPrice(totalBalance)}</p>
        </div>
      </div>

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
      ) : giftCards.length === 0 ? (
        <div className="text-center py-20 premium-card rounded-2xl bg-white">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-slate-50 flex items-center justify-center mb-4">
            <Gift className="h-8 w-8 text-slate-300" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">No gift cards yet</h3>
          <p className="text-slate-500">Gift cards will appear here when customers purchase them.</p>
        </div>
      ) : (
        <div className="premium-card rounded-2xl bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Code</th>
                  <th className="text-left p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Initial</th>
                  <th className="text-left p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Balance</th>
                  <th className="text-left p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Status</th>
                  <th className="text-left p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Purchaser</th>
                  <th className="text-left p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Recipient</th>
                  <th className="text-left p-4 font-semibold text-slate-500 text-xs uppercase tracking-wider">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {giftCards.map((gc) => (
                  <tr key={gc.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 font-mono font-semibold text-slate-900 tracking-wider">{gc.code}</td>
                    <td className="p-4 text-slate-600">{formatPrice(gc.initialAmount)}</td>
                    <td className="p-4 font-semibold text-slate-900">{formatPrice(gc.balance)}</td>
                    <td className="p-4">
                      {gc.isActive ? (
                        gc.balance > 0 ? (
                          <Badge variant="default">Active</Badge>
                        ) : (
                          <Badge variant="secondary">Used</Badge>
                        )
                      ) : (
                        <Badge variant="destructive">Inactive</Badge>
                      )}
                    </td>
                    <td className="p-4 text-slate-600">{gc.purchasedBy || "—"}</td>
                    <td className="p-4 text-slate-600">{gc.recipientEmail || "—"}</td>
                    <td className="p-4 text-slate-500">{formatDate(gc.createdAt)}</td>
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
