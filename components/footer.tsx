"use client";

import Link from "next/link";
import { useState } from "react";

export function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setSubscribed(true);
        setEmail("");
      }
    } catch {}
  }

  return (
    <footer className="bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8">
          {/* Brand + Newsletter */}
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="h-7 w-7 rounded-md bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center">
                <span className="text-white font-bold text-xs tracking-tighter">ZG</span>
              </div>
              <span className="text-base font-bold tracking-tight">Zigzel</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-xs mb-4">
              The print-on-demand marketplace for unique designs. T-shirts, mugs, posters, phone cases, 3D prints & more. Made to order, shipped worldwide.
            </p>
            {subscribed ? (
              <p className="text-emerald-400 text-xs font-medium">Subscribed! Check your email.</p>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-1.5 max-w-xs">
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 bg-white/5 border border-white/10 rounded-md px-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500/50"
                  required
                />
                <button
                  type="submit"
                  className="bg-violet-500 hover:bg-violet-600 text-white text-xs font-semibold px-3 py-1.5 rounded-md transition-colors shrink-0"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>

          {/* Shop */}
          <div>
            <h4 className="font-semibold text-xs uppercase tracking-wider text-slate-500 mb-3">Shop</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/shop" className="text-slate-400 hover:text-white transition-colors">All Products</Link></li>
              <li><Link href="/shop?category=t-shirts" className="text-slate-400 hover:text-white transition-colors">T-Shirts</Link></li>
              <li><Link href="/shop?category=mugs" className="text-slate-400 hover:text-white transition-colors">Mugs</Link></li>
              <li><Link href="/shop?category=posters-art" className="text-slate-400 hover:text-white transition-colors">Posters & Art</Link></li>
              <li><Link href="/shop?category=phone-cases" className="text-slate-400 hover:text-white transition-colors">Phone Cases</Link></li>
              <li><Link href="/shop?category=stickers" className="text-slate-400 hover:text-white transition-colors">Stickers</Link></li>
              <li><Link href="/shop?category=3d-designs" className="text-slate-400 hover:text-white transition-colors">3D Designs</Link></li>
              <li><Link href="/deals" className="text-slate-400 hover:text-white transition-colors">Deals</Link></li>
            </ul>
          </div>

          {/* Sell */}
          <div>
            <h4 className="font-semibold text-xs uppercase tracking-wider text-slate-500 mb-3">Sell</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/sell" className="text-slate-400 hover:text-white transition-colors">Start Selling</Link></li>
              <li><Link href="/sell/apply" className="text-slate-400 hover:text-white transition-colors">Apply as Artist</Link></li>
              <li><Link href="/affiliates" className="text-slate-400 hover:text-white transition-colors">Affiliates</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="font-semibold text-xs uppercase tracking-wider text-slate-500 mb-3">Resources</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/blog" className="text-slate-400 hover:text-white transition-colors">Blog</Link></li>
              <li><Link href="/help" className="text-slate-400 hover:text-white transition-colors">Help Center</Link></li>
              <li><Link href="/about" className="text-slate-400 hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="text-slate-400 hover:text-white transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-semibold text-xs uppercase tracking-wider text-slate-500 mb-3">Legal</h4>
            <ul className="space-y-2 text-xs">
              <li><Link href="/privacy" className="text-slate-400 hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="text-slate-400 hover:text-white transition-colors">Terms of Service</Link></li>
              <li><Link href="/refunds" className="text-slate-400 hover:text-white transition-colors">Refund Policy</Link></li>
              <li><Link href="/shipping" className="text-slate-400 hover:text-white transition-colors">Shipping Info</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5 mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-slate-500 text-[11px]">
            &copy; {new Date().getFullYear()} Zigzel Inc. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-slate-600 text-[11px]">Payments via</span>
            <div className="flex items-center gap-2 text-slate-400">
              <span className="text-[10px] font-bold tracking-wider border border-slate-700 rounded px-1.5 py-0.5">VISA</span>
              <span className="text-[10px] font-bold tracking-wider border border-slate-700 rounded px-1.5 py-0.5">MC</span>
              <span className="text-[10px] font-bold tracking-wider border border-slate-700 rounded px-1.5 py-0.5">AMEX</span>
              <span className="text-[10px] font-bold tracking-wider border border-slate-700 rounded px-1.5 py-0.5">STRIPE</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
