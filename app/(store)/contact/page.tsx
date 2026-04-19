import type { Metadata } from "next";
import { Mail, Clock, Calendar, ChevronRight } from "lucide-react";
import Link from "next/link";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with the Zivowan team. We're here to help with orders, seller support, partnerships, and more.",
};

const faqs = [
  {
    question: "How do I request a refund for a digital product?",
    summary:
      "Refund requests can be submitted within 14 days of purchase through your order history.",
  },
  {
    question: "How do I become a seller on Zivowan?",
    summary:
      "Visit the Sell page to apply. Approval typically takes 2-3 business days.",
  },
  {
    question: "Is my payment information secure?",
    summary:
      "All transactions are encrypted end-to-end with industry-standard SSL/TLS protocols.",
  },
];

const contactDetails = [
  {
    icon: Mail,
    label: "Email",
    value: "support@zivowan.com",
    href: "mailto:support@zivowan.com",
  },
  {
    icon: Clock,
    label: "Response Time",
    value: "24-48 hours",
  },
  {
    icon: Calendar,
    label: "Hours",
    value: "Mon-Fri 9am-6pm EST",
  },
];

export default function ContactPage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 py-20 animate-fade-in">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            <span className="gradient-text">Get in Touch</span>
          </h1>
          <p className="mt-4 text-lg text-slate-400 max-w-2xl mx-auto">
            Have a question, concern, or idea? Our team is ready to help you
            navigate your mental health marketplace experience.
          </p>
        </div>
      </section>

      {/* Contact Grid */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-10 lg:grid-cols-5">
          {/* Form — takes 3 columns */}
          <div className="lg:col-span-3">
            <ContactForm />
          </div>

          {/* Info sidebar — takes 2 columns */}
          <div className="lg:col-span-2 space-y-6 animate-fade-in-up">
            {contactDetails.map((item) => (
              <div
                key={item.label}
                className="premium-card rounded-2xl p-6 flex items-start gap-4"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/10">
                  <item.icon className="h-5 w-5 text-amber-500" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-400">
                    {item.label}
                  </p>
                  {item.href ? (
                    <a
                      href={item.href}
                      className="text-white font-semibold hover:text-amber-500 transition-colors"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <p className="text-white font-semibold">{item.value}</p>
                  )}
                </div>
              </div>
            ))}

            {/* Extra note */}
            <div className="glass rounded-2xl p-6">
              <p className="text-sm text-slate-400 leading-relaxed">
                For urgent account or safety concerns, please email us directly
                and include <span className="text-amber-500 font-medium">[URGENT]</span> in
                the subject line for priority handling.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Preview */}
      <section className="mx-auto max-w-4xl px-6 pb-20">
        <h2 className="text-2xl font-bold text-white mb-6 animate-fade-in">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {faqs.map((faq) => (
            <Link
              key={faq.question}
              href="/help"
              className="premium-card rounded-2xl p-6 flex items-center justify-between gap-4 group hover:border-amber-500/30 transition-colors animate-fade-in-up"
            >
              <div>
                <h3 className="font-semibold text-white group-hover:text-amber-500 transition-colors">
                  {faq.question}
                </h3>
                <p className="text-sm text-slate-400 mt-1">{faq.summary}</p>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-slate-600 group-hover:text-amber-500 transition-colors" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
