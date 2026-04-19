import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle, Zap, ShieldCheck, Infinity } from "lucide-react";

export const metadata: Metadata = {
  title: "Order Confirmed",
};

const trustBadges = [
  { icon: Zap, label: "Instant Delivery" },
  { icon: ShieldCheck, label: "Secure Payment" },
  { icon: Infinity, label: "Lifetime Access" },
];

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full text-center">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-green-500" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-slate-900 mb-3">
          Order Confirmed!
        </h1>

        <p className="text-slate-600 mb-2">
          Thank you for your purchase. Your digital products are ready to
          download.
        </p>

        <p className="text-slate-500 text-sm mb-8">
          Check your email for download links and receipt.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-10">
          <Link
            href="/dashboard/downloads"
            className="inline-flex items-center justify-center px-6 py-3 bg-amber-500 text-white font-medium rounded-lg hover:bg-amber-600 transition-colors w-full sm:w-auto"
          >
            Go to Downloads
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center justify-center px-6 py-3 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors w-full sm:w-auto"
          >
            Continue Shopping
          </Link>
        </div>

        <div className="flex items-center justify-center gap-8 pt-8 border-t border-slate-100">
          {trustBadges.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex flex-col items-center gap-1.5 text-slate-500"
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-medium">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
