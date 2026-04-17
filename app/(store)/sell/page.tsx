import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Sell on Zivowan | Zivowan",
  description: "Sell your therapy worksheets, CBT workbooks, and counseling resources to thousands of mental health professionals. Earn 80% commission.",
};

const benefits = [
  {
    title: "80% Commission",
    description: "Keep the majority of every sale. Your clinical expertise deserves to be rewarded generously.",
    icon: "M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    title: "Reach 4,800+ Mental Health Professionals",
    description: "Your worksheets and resources reach therapists, counselors, social workers, and psychologists actively looking for clinical tools.",
    icon: "M18 18.72a9.094 9.094 0 003.741-5.972 9.003 9.003 0 00-8.652-10.643A9.004 9.004 0 003.26 8.658a9.094 9.094 0 003.741 5.972M12 12a3 3 0 100-6 3 3 0 000 6zm0 0v.01M12 15a6.978 6.978 0 00-4.773 1.86l-.003.002",
  },
  {
    title: "We Handle Payments & Delivery",
    description: "Secure file hosting, instant download links, and license management. Focus on creating great clinical resources.",
    icon: "M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5",
  },
  {
    title: "Built-in Licensing & Usage Rights",
    description: "Set single-use, clinic-wide, or unlimited licenses. Control how your therapy resources are used and distributed.",
    icon: "M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z",
  },
];

const steps = [
  { number: "1", title: "Apply", description: "Submit your application with details about your clinical background and the resources you create." },
  { number: "2", title: "Get Approved", description: "Our team reviews your application within 2 business days to ensure quality standards." },
  { number: "3", title: "Upload", description: "List your therapy worksheets, workbooks, treatment plans, and other mental health resources." },
  { number: "4", title: "Earn", description: "Start earning 80% commission on every sale, with weekly payouts to your account." },
];

const productTypes = [
  "Therapy Worksheets (CBT, DBT, ACT)",
  "Self-Help Workbooks & Journals",
  "Treatment Plan Templates",
  "Session Notes & Intake Forms",
  "Meditation & Mindfulness Guides",
  "Psychoeducation Handouts",
  "Group Therapy Activities",
  "Child & Teen Therapy Resources",
];

export default function SellPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-emerald-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              Share Your Clinical Expertise on Zivowan
            </h1>
            <p className="mt-6 text-lg text-emerald-100">
              Sell your therapy worksheets, CBT workbooks, and counseling resources
              to thousands of mental health professionals and individuals seeking self-help tools.
            </p>
            <div className="mt-10">
              <Button asChild size="lg" className="bg-white text-emerald-900 hover:bg-emerald-50">
                <Link href="/sell/apply">Apply to Sell</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* What You Can Sell */}
      <section className="py-16 bg-emerald-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900">What You Can Sell</h2>
            <p className="mt-2 text-gray-600">Digital resources created by mental health professionals, for mental health professionals</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {productTypes.map((type) => (
              <div key={type} className="bg-white rounded-xl p-4 text-center text-sm font-medium text-gray-700 shadow-sm border border-emerald-100">
                {type}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">Why Sell on Zivowan</h2>
            <p className="mt-2 text-gray-600">The marketplace built specifically for mental health creators</p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2">
            {benefits.map((benefit) => (
              <Card key={benefit.title} className="p-6">
                <CardContent className="flex gap-4 p-0">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-emerald-100">
                    <svg className="h-6 w-6 text-emerald-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d={benefit.icon} />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{benefit.title}</h3>
                    <p className="mt-1 text-gray-600">{benefit.description}</p>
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
            <p className="mt-2 text-gray-600">Get started in four simple steps</p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div key={step.number} className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-900 text-white text-xl font-bold">
                  {step.number}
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
          <h2 className="text-3xl font-bold text-gray-900">Ready to Start Selling?</h2>
          <p className="mt-3 text-gray-600">
            Apply now and join hundreds of therapists, counselors, and mental health professionals
            earning passive income by sharing their clinical resources on Zivowan.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href="/sell/apply">Apply Now</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
