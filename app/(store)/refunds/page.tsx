import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Refund Policy | Zivowan",
};

export default function RefundPolicyPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 py-16">
        <div className="mx-auto max-w-4xl px-6">
          <h1 className="text-3xl font-bold text-white sm:text-4xl">
            Refund Policy
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Last updated: April 2026
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-6 py-12">
        <p className="text-sm leading-relaxed text-slate-600">
          At Zivowan, we want you to be completely satisfied with your
          purchases. Because we sell digital products, our refund policy is
          designed to be fair to both buyers and sellers. Please review the
          details below.
        </p>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900">
            Digital Products
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            All digital products purchased on Zivowan are eligible for a refund
            within <strong>30 days</strong> of purchase if the product does not
            match its description or fails to deliver the content as advertised.
            Since digital products are delivered instantly and cannot be
            &quot;returned,&quot; refunds are evaluated on a case-by-case basis
            to ensure fairness.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900">Eligibility</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            You may be eligible for a refund if:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-sm leading-relaxed text-slate-600">
            <li>
              The product does not match the description, preview, or
              screenshots provided on the listing page.
            </li>
            <li>
              The product file is corrupted, incomplete, or cannot be
              downloaded.
            </li>
            <li>
              You were charged multiple times for the same product due to a
              technical error.
            </li>
            <li>
              The product contains significantly less content than what was
              advertised.
            </li>
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Refunds are <strong>not</strong> granted for:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-sm leading-relaxed text-slate-600">
            <li>Change of mind after downloading the product.</li>
            <li>
              Dissatisfaction with the style, approach, or subjective quality of
              the content.
            </li>
            <li>
              Inability to use the product due to incompatible software or
              devices on your end.
            </li>
            <li>Purchases made more than 30 days ago.</li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900">
            How to Request a Refund
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            To request a refund, follow these steps:
          </p>
          <ol className="mt-3 list-decimal space-y-2 pl-6 text-sm leading-relaxed text-slate-600">
            <li>
              Log in to your Zivowan account and navigate to your order history.
            </li>
            <li>
              Select the product you would like to request a refund for and
              click &quot;Request Refund.&quot;
            </li>
            <li>
              Provide a detailed reason for your refund request, including any
              supporting evidence such as screenshots.
            </li>
            <li>
              Submit the request. Our team will review it and respond within 5
              business days.
            </li>
          </ol>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Alternatively, you can email us directly at{" "}
            <strong>support@zivowan.com</strong> with your order number and
            reason for the refund.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900">
            Processing Time
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Once your refund request is approved, please allow the following
            processing times:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-sm leading-relaxed text-slate-600">
            <li>
              <strong>Credit/Debit Card:</strong> 5-10 business days for the
              refund to appear on your statement.
            </li>
            <li>
              <strong>PayPal:</strong> 3-5 business days.
            </li>
            <li>
              <strong>Zivowan Wallet Credit:</strong> Instant upon approval.
            </li>
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Refunds are issued to the original payment method used at the time
            of purchase.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900">Exceptions</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Certain products may be marked as &quot;non-refundable&quot; by the
            seller at the time of listing. These products will be clearly labeled
            on the product page before purchase. Additionally, products acquired
            during promotional events or at heavily discounted prices may have
            modified refund terms, which will be stated at the time of sale.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900">Memberships</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            If you purchase a Zivowan membership or subscription plan, you are
            eligible for a <strong>prorated refund within the first 7 days</strong>{" "}
            of your billing cycle. After 7 days, no refund will be issued for
            that billing period, but you may cancel your membership at any time
            to prevent future charges. Your access will continue until the end
            of the current billing period.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900">Gift Cards</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Gift cards purchased on Zivowan are <strong>non-refundable once
            redeemed</strong>. Unredeemed gift cards may be refunded within 14
            days of purchase. Gift card balances cannot be converted to cash.
            If a product purchased with a gift card is refunded, the refund
            amount will be credited back to your gift card balance, not to a
            payment method.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900">Contact Us</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            If you have any questions about our refund policy or need assistance
            with a refund request, please reach out to us:
          </p>
          <div className="mt-3 text-sm leading-relaxed text-slate-600">
            <p>
              <strong>Email:</strong> support@zivowan.com
            </p>
            <p className="mt-1">
              <strong>Address:</strong> Zivowan Inc., Customer Support
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
