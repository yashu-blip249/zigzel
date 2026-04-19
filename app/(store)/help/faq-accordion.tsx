"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FaqItem {
  question: string;
  answer: string;
}

interface FaqCategory {
  id: string;
  title: string;
  items: FaqItem[];
}

const faqData: FaqCategory[] = [
  {
    id: "shopping-orders",
    title: "Shopping & Orders",
    items: [
      {
        question: "How do I purchase a product?",
        answer:
          "Browse our marketplace, add items to your cart, and proceed to checkout. You can purchase individual products or bundle multiple items together for a streamlined checkout experience.",
      },
      {
        question: "What payment methods do you accept?",
        answer:
          "We accept all major credit and debit cards (Visa, Mastercard, American Express), as well as PayPal. All transactions are processed securely with industry-standard encryption.",
      },
      {
        question: "Can I get a receipt for my purchase?",
        answer:
          "Yes, a receipt is automatically emailed to you after every purchase. You can also access and download receipts at any time from your order history in your account dashboard.",
      },
      {
        question: "Do you offer bulk/team pricing?",
        answer:
          "Many sellers offer team or organization licenses at discounted rates. Check the product listing for available license tiers, or contact the seller directly to discuss custom bulk pricing for your practice or organization.",
      },
    ],
  },
  {
    id: "digital-downloads",
    title: "Digital Downloads",
    items: [
      {
        question: "How do I download my purchased products?",
        answer:
          "After purchase, download links appear on your order confirmation page and are also sent to your email. You can re-download any purchased product from the \"My Downloads\" section in your account.",
      },
      {
        question: "What format are the digital products in?",
        answer:
          "Products are available in various formats depending on the seller, including PDF, DOCX, PPTX, audio (MP3), and video (MP4). Format details are listed on each product page before purchase.",
      },
      {
        question: "Do my downloads expire?",
        answer:
          "No, your downloads do not expire. Once purchased, you have lifetime access to your products and can re-download them at any time from your account dashboard.",
      },
      {
        question: "Can I use products with my clients?",
        answer:
          "Most products include a single-practitioner license for use with your own clients. Check each product's license terms for specifics. Some sellers offer extended licenses for sharing within group practices or organizations.",
      },
    ],
  },
  {
    id: "selling",
    title: "Selling on Zivowan",
    items: [
      {
        question: "How do I become a seller?",
        answer:
          "Visit our Sell page and submit a seller application. We review applications within 2-3 business days to ensure all products meet our quality and ethical standards for mental health resources.",
      },
      {
        question: "What commission does Zivowan take?",
        answer:
          "Zivowan takes a 15% commission on each sale, which covers payment processing, platform hosting, and marketplace exposure. Sellers keep 85% of every transaction with no hidden fees.",
      },
      {
        question: "How do payouts work?",
        answer:
          "Payouts are processed on a bi-weekly schedule via direct bank transfer or PayPal. You can track your earnings and payout history in your seller dashboard at any time.",
      },
      {
        question: "What types of products can I sell?",
        answer:
          "You can sell digital worksheets, therapy tools, psychoeducation materials, guided meditations, e-books, courses, and other mental health resources. All products are reviewed to ensure they meet professional and ethical standards.",
      },
    ],
  },
  {
    id: "account-billing",
    title: "Account & Billing",
    items: [
      {
        question: "How do I reset my password?",
        answer:
          "Click \"Forgot Password\" on the login page and enter your email address. You'll receive a password reset link within a few minutes. If you don't see the email, check your spam folder.",
      },
      {
        question: "How do I cancel my membership?",
        answer:
          "You can cancel your membership at any time from the Billing section in your account settings. Your access will continue until the end of your current billing period with no additional charges.",
      },
      {
        question: "How do I request a refund?",
        answer:
          "Refund requests can be submitted within 14 days of purchase through your order history. Select the order, click \"Request Refund,\" and our team will review your request within 2-3 business days.",
      },
      {
        question: "How do I update my payment method?",
        answer:
          "Navigate to Account Settings and select the Billing tab. From there you can add, remove, or set a default payment method. Changes take effect immediately for future transactions.",
      },
    ],
  },
];

export function FaqAccordion() {
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());

  const toggleItem = (key: string) => {
    setOpenItems((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  return (
    <div className="space-y-10">
      {faqData.map((category) => (
        <div key={category.id} id={category.id}>
          <h3 className="text-lg font-semibold text-slate-900 mb-4">
            {category.title}
          </h3>
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            {category.items.map((item, idx) => {
              const key = `${category.id}-${idx}`;
              const isOpen = openItems.has(key);

              return (
                <div
                  key={key}
                  className={
                    idx < category.items.length - 1
                      ? "border-b border-slate-200"
                      : ""
                  }
                >
                  <button
                    onClick={() => toggleItem(key)}
                    className="flex w-full items-center justify-between py-4 px-5 text-left text-sm font-medium text-slate-900 transition hover:bg-slate-50"
                  >
                    {item.question}
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
