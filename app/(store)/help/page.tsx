import type { Metadata } from "next";
import {
  ShoppingCart,
  Download,
  Store,
  CreditCard,
  HelpCircle,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { FaqAccordion } from "./faq-accordion";

export const metadata: Metadata = {
  title: "Help Center",
  description:
    "Find answers to common questions about shopping, print-on-demand products, selling, and account management on Zigzel.",
};

const categories = [
  {
    icon: ShoppingCart,
    title: "Shopping & Orders",
    description: "Purchasing, payments, receipts, and pricing questions.",
    href: "#shopping-orders",
  },
  {
    icon: Download,
    title: "Products & Shipping",
    description: "Product quality, shipping times, tracking, and returns.",
    href: "#products-shipping",
  },
  {
    icon: Store,
    title: "Selling on Zigzel",
    description: "Becoming a seller, commissions, payouts, and product types.",
    href: "#selling",
  },
  {
    icon: CreditCard,
    title: "Account & Billing",
    description: "Passwords, memberships, refunds, and payment methods.",
    href: "#account-billing",
  },
];

export default function HelpCenterPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 py-20 animate-fade-in">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <div className="mb-4 inline-flex items-center justify-center rounded-full bg-white/10 p-3">
            <HelpCircle className="h-8 w-8 text-teal-400" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            <span className="gradient-text">Help Center</span>
          </h1>
          <p className="mt-4 text-lg text-slate-400 max-w-2xl mx-auto">
            Find answers to common questions about shopping, selling, and
            managing your account on Zigzel.
          </p>
        </div>
      </section>

      {/* Category Quick Links */}
      <section className="mx-auto max-w-5xl px-6 py-16">
        <h2 className="text-2xl font-semibold text-slate-900 text-center mb-10">
          Browse by Category
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <a
              key={cat.title}
              href={cat.href}
              className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-teal-300 hover:shadow-md"
            >
              <cat.icon className="h-8 w-8 text-teal-600 mb-3 transition group-hover:scale-110" />
              <h3 className="font-semibold text-slate-900">{cat.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{cat.description}</p>
            </a>
          ))}
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="mx-auto max-w-3xl px-6 pb-16">
        <h2 className="text-2xl font-semibold text-slate-900 text-center mb-10">
          Frequently Asked Questions
        </h2>
        <FaqAccordion />
      </section>

      {/* Contact CTA */}
      <section className="bg-slate-50 border-t border-slate-200">
        <div className="mx-auto max-w-3xl px-6 py-16 text-center">
          <h2 className="text-2xl font-semibold text-slate-900">
            Still need help?
          </h2>
          <p className="mt-3 text-slate-500">
            Our support team is happy to assist with any questions not covered
            here.
          </p>
          <Link
            href="/contact"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-teal-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-teal-700"
          >
            Contact Us
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
