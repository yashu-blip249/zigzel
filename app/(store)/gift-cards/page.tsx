"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Gift, Heart, Sparkles, Check, ArrowRight } from "lucide-react";

const PRESET_AMOUNTS = [1000, 2500, 5000, 10000]; // in cents

function formatDollars(cents: number): string {
  return `$${(cents / 100).toFixed(0)}`;
}

export default function GiftCardsPage() {
  const [selectedAmount, setSelectedAmount] = useState(2500);
  const [customAmount, setCustomAmount] = useState("");
  const [isCustom, setIsCustom] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const finalAmount = isCustom
    ? Math.round(parseFloat(customAmount || "0") * 100)
    : selectedAmount;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (finalAmount < 500) {
      setError("Minimum gift card amount is $5.");
      return;
    }
    if (!recipientEmail) {
      setError("Please enter a recipient email.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/gift-cards/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: finalAmount,
          recipientEmail,
          message,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Failed to purchase gift card");
      }
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
        <div className="text-center animate-scale-in">
          <div className="mx-auto h-20 w-20 rounded-full bg-emerald-50 flex items-center justify-center mb-6">
            <Check className="h-10 w-10 text-emerald-500" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            Gift Card Sent!
          </h2>
          <p className="text-slate-500 max-w-md mx-auto mb-6">
            A gift card worth {formatDollars(finalAmount)} has been sent to{" "}
            <span className="font-medium text-slate-700">{recipientEmail}</span>.
            They&apos;ll receive it in their inbox shortly.
          </p>
          <Button variant="accent" onClick={() => { setSuccess(false); setRecipientEmail(""); setMessage(""); }}>
            Send Another Gift Card
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-pink-500/15 via-transparent to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="text-center animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/10 px-4 py-1.5 mb-6">
              <Gift className="h-4 w-4 text-pink-400" />
              <span className="text-sm font-semibold text-pink-400">Perfect Gift</span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Give the Gift of <span className="gradient-text">Wellness</span>
            </h1>
            <p className="mt-4 text-lg text-slate-300 max-w-2xl mx-auto">
              Share the journey to better health with someone you love. Our gift cards never expire.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12 -mt-8 relative z-10">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            {/* Gift Card Preview */}
            <div className="lg:col-span-2">
              <div className="sticky top-24">
                <div className="premium-card rounded-2xl overflow-hidden">
                  <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-amber-900 p-8 text-white">
                    <div className="absolute top-4 right-4">
                      <Sparkles className="h-6 w-6 text-amber-400/50" />
                    </div>
                    <div className="flex items-center gap-2 mb-8">
                      <div className="h-8 w-8 rounded-lg bg-white/10 flex items-center justify-center">
                        <span className="text-sm font-bold">ZW</span>
                      </div>
                      <span className="font-semibold tracking-tight">Zivowan</span>
                    </div>
                    <p className="text-xs uppercase tracking-widest text-slate-400 mb-1">Gift Card</p>
                    <p className="text-3xl font-bold gradient-text">
                      {finalAmount >= 500 ? formatDollars(finalAmount) : "$0"}
                    </p>
                    <div className="mt-8 flex items-center gap-2">
                      <Heart className="h-4 w-4 text-pink-400" />
                      <p className="text-sm text-slate-300">
                        {recipientEmail || "recipient@email.com"}
                      </p>
                    </div>
                  </div>
                  {message && (
                    <div className="bg-white p-5 border-t">
                      <p className="text-xs uppercase tracking-widest text-slate-400 mb-1">Personal Message</p>
                      <p className="text-sm text-slate-700 italic">&ldquo;{message}&rdquo;</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="lg:col-span-3 space-y-8">
              {/* Amount Selection */}
              <div className="premium-card rounded-2xl bg-white p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-4">
                  Choose an Amount
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                  {PRESET_AMOUNTS.map((amount) => (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => { setSelectedAmount(amount); setIsCustom(false); }}
                      className={`rounded-xl py-3 text-center font-bold transition-all ${
                        !isCustom && selectedAmount === amount
                          ? "bg-amber-500 text-white shadow-md scale-105"
                          : "bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200"
                      }`}
                    >
                      {formatDollars(amount)}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsCustom(true)}
                    className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                      isCustom
                        ? "bg-amber-500 text-white"
                        : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200"
                    }`}
                  >
                    Custom
                  </button>
                  {isCustom && (
                    <div className="flex-1 relative animate-fade-in">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">$</span>
                      <Input
                        type="number"
                        min="5"
                        max="500"
                        step="1"
                        value={customAmount}
                        onChange={(e) => setCustomAmount(e.target.value)}
                        className="pl-7"
                        placeholder="50"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Recipient */}
              <div className="premium-card rounded-2xl bg-white p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-4">
                  Recipient Details
                </h2>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="recipientEmail">Recipient Email</Label>
                    <Input
                      id="recipientEmail"
                      type="email"
                      value={recipientEmail}
                      onChange={(e) => setRecipientEmail(e.target.value)}
                      placeholder="friend@example.com"
                      className="mt-1.5"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="message">Personal Message (optional)</Label>
                    <Textarea
                      id="message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Wishing you health and happiness..."
                      rows={3}
                      className="mt-1.5"
                      maxLength={200}
                    />
                    <p className="text-xs text-slate-400 mt-1">
                      {message.length}/200 characters
                    </p>
                  </div>
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 animate-fade-in">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                variant="accent"
                size="xl"
                className="w-full"
                disabled={loading || finalAmount < 500}
              >
                {loading ? (
                  "Processing..."
                ) : (
                  <>
                    Purchase Gift Card {finalAmount >= 500 && `- ${formatDollars(finalAmount)}`}
                    <ArrowRight className="h-5 w-5 ml-1" />
                  </>
                )}
              </Button>

              <p className="text-center text-xs text-slate-400">
                Gift cards are non-refundable and never expire. Can be redeemed for any product on Zivowan.
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
