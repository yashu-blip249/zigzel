"use client";

import { useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/lib/cart-store";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ProductImage } from "@/components/product-image";

export default function CartPage() {
  const { items, removeItem, clearCart, getTotal } = useCartStore();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [discount, setDiscount] = useState<{ code: string; amount: number; type: string } | null>(null);

  async function handleApplyCoupon() {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError("");
    setDiscount(null);

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode.trim(), cartTotal: getTotal() }),
      });
      const data = await res.json();

      if (!res.ok) {
        setCouponError(data.error || "Invalid coupon code");
      } else {
        setDiscount({ code: data.code, amount: data.discount, type: data.type });
      }
    } catch {
      setCouponError("Failed to validate coupon. Please try again.");
    } finally {
      setCouponLoading(false);
    }
  }

  function removeCoupon() {
    setDiscount(null);
    setCouponCode("");
    setCouponError("");
  }

  const subtotal = getTotal();
  const discountAmount = discount?.amount ?? 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);

  async function handleCheckout() {
    if (items.length === 0) return;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError("Please enter a valid email address");
      return;
    }
    setEmailError("");
    setIsCheckingOut(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          items: items.map((item) => ({
            id: item.id,
            type: item.type,
          })),
          ...(discount ? { couponCode: discount.code } : {}),
        }),
      });

      const data = await res.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error(data.error || "Checkout failed");
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setIsCheckingOut(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8 animate-fade-in">
        <div className="mx-auto h-20 w-20 rounded-2xl bg-slate-100 flex items-center justify-center">
          <svg className="h-10 w-10 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
          </svg>
        </div>
        <h1 className="mt-6 text-2xl font-bold text-slate-900">Your cart is empty</h1>
        <p className="mt-2 text-slate-500">
          Browse our collection and find something you love.
        </p>
        <Button asChild variant="accent" className="mt-8" size="lg">
          <Link href="/shop">Browse Products</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Continue Shopping + Header */}
      <div className="mb-8 animate-fade-in">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors mb-4"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
          Continue Shopping
        </Link>
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Shopping Cart</h1>
          <button
            onClick={clearCart}
            className="text-sm font-medium text-slate-400 hover:text-red-500 transition-colors"
          >
            Clear Cart
          </button>
        </div>
        <p className="mt-1 text-sm text-slate-400">{items.length} item{items.length !== 1 ? "s" : ""} in your cart</p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4 animate-fade-in-up">
          {items.map((item, index) => (
            <div
              key={`${item.type}-${item.id}`}
              className="premium-card rounded-2xl bg-white overflow-hidden"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="flex items-start sm:items-center gap-3 sm:gap-5 p-4 sm:p-5">
                <div className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-xl overflow-hidden">
                  <ProductImage
                    category={item.type === "bundle" ? "templates" : "nutrition"}
                    title={item.title}
                    className="h-full w-full"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <Link
                    href={item.type === "bundle" ? `/shop/bundles/${item.slug}` : `/shop/${item.slug}`}
                    className="font-semibold text-sm sm:text-base text-slate-900 hover:text-amber-600 transition-colors line-clamp-2"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-0.5 text-xs font-medium text-slate-400 uppercase tracking-wide">{item.type}</p>
                  <div className="mt-1.5 flex items-center justify-between sm:hidden">
                    <p className="text-base font-bold text-slate-900">{formatPrice(item.price)}</p>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-xs font-medium text-slate-400 hover:text-red-500 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
                <div className="text-right shrink-0 hidden sm:block">
                  <p className="text-lg font-bold text-slate-900">{formatPrice(item.price)}</p>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="mt-1 text-xs font-medium text-slate-400 hover:text-red-500 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="animate-slide-in-right">
          <div className="premium-card sticky top-24 rounded-2xl bg-white overflow-hidden">
            <div className="p-6">
              <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
              <Separator className="my-4" />
              <div className="space-y-2.5">
                {items.map((item) => (
                  <div key={`${item.type}-${item.id}`} className="flex justify-between text-sm">
                    <span className="text-slate-500 truncate mr-3">{item.title}</span>
                    <span className="text-slate-900 shrink-0 font-medium">{formatPrice(item.price)}</span>
                  </div>
                ))}
              </div>
              <Separator className="my-4" />

              {/* Subtotal */}
              <div className="flex justify-between">
                <span className="font-medium text-slate-600">Subtotal</span>
                <span className="font-bold text-slate-900">{formatPrice(subtotal)}</span>
              </div>

              {/* Coupon Code */}
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 block">Coupon Code</label>
                {discount ? (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center rounded-lg bg-green-50 px-2.5 py-1 text-xs font-bold text-green-700 border border-green-200/50">
                        {discount.code}
                      </span>
                      <span className="text-sm font-medium text-green-600">-{formatPrice(discountAmount)}</span>
                    </div>
                    <button
                      onClick={removeCoupon}
                      className="text-xs text-slate-400 hover:text-red-500 transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <Input
                      type="text"
                      placeholder="Enter code"
                      value={couponCode}
                      onChange={(e) => { setCouponCode(e.target.value); setCouponError(""); }}
                      className="flex-1 rounded-lg text-sm h-9"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleApplyCoupon}
                      disabled={couponLoading || !couponCode.trim()}
                      className="rounded-lg shrink-0"
                    >
                      {couponLoading ? "..." : "Apply"}
                    </Button>
                  </div>
                )}
                {couponError && <p className="mt-2 text-xs text-red-500">{couponError}</p>}
              </div>

              {/* Discount line */}
              {discount && (
                <>
                  <div className="mt-3 flex justify-between text-sm">
                    <span className="text-green-600 font-medium">Discount</span>
                    <span className="text-green-600 font-semibold">-{formatPrice(discountAmount)}</span>
                  </div>
                  <Separator className="my-3" />
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-900">Total</span>
                    <span className="text-xl font-bold text-slate-900">{formatPrice(finalTotal)}</span>
                  </div>
                </>
              )}

              {!discount && (
                <div className="mt-3 flex justify-between">
                  <span className="font-semibold text-slate-900">Total</span>
                  <span className="text-xl font-bold text-slate-900">{formatPrice(subtotal)}</span>
                </div>
              )}

              <p className="mt-1 text-xs text-slate-400">Digital products — no tax or shipping</p>

              <Separator className="my-4" />

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-slate-700">Email for delivery</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setEmailError(""); }}
                  required
                  className="rounded-xl"
                />
                {emailError && <p className="text-xs text-red-500">{emailError}</p>}
              </div>

              {/* Checkout Button */}
              <Button
                className="mt-6 w-full animate-pulse-cta"
                variant="accent"
                size="lg"
                onClick={handleCheckout}
                disabled={isCheckingOut}
              >
                {isCheckingOut ? (
                  <>
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                    </svg>
                    Processing...
                  </>
                ) : (
                  <>
                    Proceed to Checkout
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                  </>
                )}
              </Button>

              {/* Trust Badges */}
              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
                  <svg className="h-5 w-5 text-green-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                  </svg>
                  <div>
                    <p className="text-xs font-semibold text-slate-700">Secure Payment</p>
                    <p className="text-[10px] text-slate-400">256-bit SSL encryption via Stripe</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
                  <svg className="h-5 w-5 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
                  </svg>
                  <div>
                    <p className="text-xs font-semibold text-slate-700">Money-Back Guarantee</p>
                    <p className="text-[10px] text-slate-400">30-day full refund policy</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
                  <svg className="h-5 w-5 text-blue-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                  </svg>
                  <div>
                    <p className="text-xs font-semibold text-slate-700">Instant Download</p>
                    <p className="text-[10px] text-slate-400">Access your files immediately after purchase</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
