import type { Metadata } from "next";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MembershipButton } from "./membership-button";

export const metadata: Metadata = {
  title: "Membership Plans | Zivowan",
  description: "Unlock exclusive access to all premium mental health digital products with a Zivowan membership. Therapy worksheets, workbooks, and professional tools.",
};

async function getPlans() {
  try {
    return await db.membershipPlan.findMany({
      where: { isActive: true },
      orderBy: { price: "asc" },
    });
  } catch {
    // DB not available (build time)
    return [];
  }
}

export default async function MembershipPage() {
  const plans = await getPlans();

  return (
    <>
      {/* Hero */}
      <section className="bg-emerald-900 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              Zivowan Membership
            </h1>
            <p className="mt-4 text-lg text-emerald-100">
              Get unlimited access to exclusive therapy worksheets, professional tools,
              and members-only mental health resources.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {plans.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-gray-500">No membership plans available at the moment. Check back soon!</p>
            </div>
          ) : (
            <div className={`grid grid-cols-1 gap-8 ${plans.length === 1 ? "max-w-md mx-auto" : plans.length === 2 ? "sm:grid-cols-2 max-w-3xl mx-auto" : "sm:grid-cols-2 lg:grid-cols-3"}`}>
              {plans.map((plan, index) => {
                const isPopular = index === Math.floor(plans.length / 2) && plans.length > 1;
                return (
                  <Card
                    key={plan.id}
                    className={`relative overflow-hidden ${isPopular ? "border-2 border-emerald-500 shadow-lg" : ""}`}
                  >
                    {isPopular && (
                      <div className="absolute top-0 right-0">
                        <Badge className="rounded-none rounded-bl-lg">Most Popular</Badge>
                      </div>
                    )}
                    <CardContent className="p-8">
                      <h3 className="text-xl font-semibold text-gray-900">{plan.name}</h3>
                      <p className="mt-2 text-sm text-gray-600">{plan.description}</p>
                      <div className="mt-6">
                        <span className="text-4xl font-bold text-emerald-900">
                          {formatPrice(plan.price)}
                        </span>
                        <span className="text-gray-500">/{plan.interval}</span>
                      </div>

                      <ul className="mt-8 space-y-3">
                        {plan.features.map((feature) => (
                          <li key={feature} className="flex items-start gap-2">
                            <svg className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                            </svg>
                            <span className="text-sm text-gray-700">{feature}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-8">
                        <MembershipButton planId={plan.id} isPopular={isPopular} />
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-stone-50 py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold text-gray-900">
            Frequently Asked Questions
          </h2>
          <div className="mt-10 space-y-6">
            {[
              {
                q: "Can I cancel my membership anytime?",
                a: "Yes, you can cancel your membership at any time. You will retain access until the end of your current billing period.",
              },
              {
                q: "What's included in the membership?",
                a: "Members get access to exclusive members-only products, early access to new releases, and discounts on all purchases.",
              },
              {
                q: "Is there a free trial?",
                a: "We don't currently offer free trials, but you can cancel within the first 7 days for a full refund if you're not satisfied.",
              },
            ].map((faq) => (
              <Card key={faq.q}>
                <CardContent className="p-6">
                  <h3 className="font-semibold text-gray-900">{faq.q}</h3>
                  <p className="mt-2 text-sm text-gray-600">{faq.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
