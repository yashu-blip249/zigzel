import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";
import { AffiliateJoinButton } from "./affiliate-join-button";

export const metadata: Metadata = {
  title: "Affiliate Program | Zivowan",
  description: "Earn 20% commission promoting mental health digital products. Share therapy worksheets, workbooks, and counseling resources with your audience.",
};

const features = [
  {
    title: "20% Commission",
    description: "Earn 20% on every sale made through your referral link. No caps, no limits.",
    icon: "M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    title: "30-Day Cookies",
    description: "Your referral cookie lasts 30 days, so you get credit even if customers return later to purchase.",
    icon: "M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    title: "Real-Time Tracking",
    description: "Monitor your clicks, conversions, and earnings in real-time through your affiliate dashboard.",
    icon: "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z",
  },
  {
    title: "Monthly Payouts",
    description: "Receive your earnings via PayPal every month with a minimum payout of just $25.",
    icon: "M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z",
  },
];

const steps = [
  { title: "Sign Up", description: "Create your free affiliate account in seconds." },
  { title: "Share", description: "Get your unique referral link and share it with your audience." },
  { title: "Earn", description: "Earn 20% commission on every successful referral." },
];

export default function AffiliatePage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-emerald-900 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              Earn With Zivowan
            </h1>
            <p className="mt-4 text-lg text-emerald-100">
              Join our affiliate program and earn 20% commission promoting
              mental health worksheets, therapy workbooks, and counseling resources.
            </p>
            <div className="mt-10">
              <AffiliateJoinButton />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">Why Join Our Program</h2>
            <p className="mt-2 text-gray-600">Maximize your earnings with industry-leading benefits</p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2">
            {features.map((feature) => (
              <Card key={feature.title} className="p-6">
                <CardContent className="flex gap-4 p-0">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-emerald-100">
                    <svg className="h-6 w-6 text-emerald-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d={feature.icon} />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{feature.title}</h3>
                    <p className="mt-1 text-gray-600">{feature.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-stone-50 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">How It Works</h2>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-3">
            {steps.map((step, i) => (
              <div key={step.title} className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-900 text-white text-xl font-bold">
                  {i + 1}
                </div>
                <h3 className="mt-4 text-lg font-semibold text-gray-900">{step.title}</h3>
                <p className="mt-2 text-sm text-gray-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900">
            Start Earning Today
          </h2>
          <p className="mt-3 text-gray-600">
            Sign in to your Zivowan account and activate your affiliate link in seconds.
          </p>
          <div className="mt-8">
            <AffiliateJoinButton />
          </div>
        </div>
      </section>
    </>
  );
}
