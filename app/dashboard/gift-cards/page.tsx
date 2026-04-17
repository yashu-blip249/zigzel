"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Gift, Search, CreditCard, Check, X } from "lucide-react";

interface GiftCardResult {
  code: string;
  balance: number;
  initialAmount: number;
  isActive: boolean;
  expiresAt: string | null;
}

function formatPrice(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

function formatDate(d: string) {
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric" }).format(new Date(d));
}

export default function GiftCardsPage() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GiftCardResult | null>(null);
  const [error, setError] = useState("");
  const [checked, setChecked] = useState(false);

  async function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    setChecked(false);

    try {
      const res = await fetch(`/api/gift-cards/check?code=${encodeURIComponent(code.trim())}`);
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Gift card not found");
      }
      const data = await res.json();
      setResult(data);
      setChecked(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setChecked(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Gift Cards</h1>
        <p className="text-sm text-slate-500 mt-1">Check your gift card balance or redeem a card</p>
      </div>

      {/* Check Balance */}
      <div className="premium-card rounded-2xl bg-white p-6 mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-10 w-10 rounded-xl bg-amber-50 flex items-center justify-center">
            <Search className="h-5 w-5 text-amber-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Check Balance</h2>
            <p className="text-sm text-slate-500">Enter your gift card code to see the remaining balance</p>
          </div>
        </div>

        <form onSubmit={handleCheck} className="flex gap-3">
          <div className="flex-1">
            <Label htmlFor="giftCode" className="sr-only">Gift Card Code</Label>
            <Input
              id="giftCode"
              value={code}
              onChange={(e) => { setCode(e.target.value.toUpperCase()); setChecked(false); }}
              placeholder="Enter gift card code"
              className="font-mono tracking-wider uppercase"
            />
          </div>
          <Button type="submit" variant="accent" disabled={loading || !code.trim()}>
            {loading ? "Checking..." : "Check"}
          </Button>
        </form>

        {checked && error && (
          <div className="mt-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 flex items-center gap-2 animate-fade-in">
            <X className="h-4 w-4 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {checked && result && (
          <div className="mt-4 animate-fade-in">
            <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-amber-900 p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-white/10 flex items-center justify-center">
                    <span className="text-sm font-bold">ZW</span>
                  </div>
                  <span className="font-semibold tracking-tight">Zivowan</span>
                </div>
                {result.isActive ? (
                  <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/30">Active</Badge>
                ) : (
                  <Badge className="bg-red-500/20 text-red-300 border-red-500/30">Inactive</Badge>
                )}
              </div>
              <p className="text-xs uppercase tracking-widest text-slate-400 mb-1">Remaining Balance</p>
              <p className="text-3xl font-bold gradient-text">{formatPrice(result.balance)}</p>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/10">
                <div>
                  <p className="text-xs text-slate-400">Original Amount</p>
                  <p className="text-sm font-medium">{formatPrice(result.initialAmount)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400">Code</p>
                  <p className="text-sm font-mono tracking-wider">{result.code}</p>
                </div>
              </div>
              {result.expiresAt && (
                <p className="text-xs text-slate-400 mt-3">
                  Expires: {formatDate(result.expiresAt)}
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Purchase CTA */}
      <div className="premium-card rounded-2xl bg-white p-6">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-amber-100 to-amber-50 flex items-center justify-center flex-shrink-0">
            <Gift className="h-6 w-6 text-amber-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-slate-900">Want to gift wellness?</h3>
            <p className="text-sm text-slate-500">Purchase a gift card for someone special.</p>
          </div>
          <a href="/gift-cards">
            <Button variant="accent">
              Buy Gift Card
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
}
