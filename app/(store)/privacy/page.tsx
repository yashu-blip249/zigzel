import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Zivowan",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-white">
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 py-16">
        <div className="mx-auto max-w-4xl px-6">
          <h1 className="text-3xl font-bold text-white sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Last updated: April 2026
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-6 py-12">
        <p className="text-sm leading-relaxed text-slate-600">
          At Zivowan, we are committed to protecting your privacy. This Privacy
          Policy explains how we collect, use, disclose, and safeguard your
          information when you use our mental health digital marketplace. Please
          read this policy carefully to understand our views and practices
          regarding your personal data.
        </p>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900">
            Information We Collect
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            We collect information you provide directly to us, including:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-sm leading-relaxed text-slate-600">
            <li>
              <strong>Account Information:</strong> Name, email address,
              password, and profile details when you create an account.
            </li>
            <li>
              <strong>Purchase Information:</strong> Billing address, payment
              method details, and transaction history for digital product
              purchases.
            </li>
            <li>
              <strong>Communications:</strong> Messages you send to sellers,
              support requests, and feedback you provide.
            </li>
            <li>
              <strong>Usage Data:</strong> Information about how you interact
              with our platform, including pages visited, products viewed, search
              queries, and download history.
            </li>
            <li>
              <strong>Device Information:</strong> IP address, browser type,
              operating system, and device identifiers.
            </li>
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Given the sensitive nature of mental health products, we take
            additional care to ensure that browsing history and purchase data
            related to mental health topics are treated with the highest level of
            confidentiality.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900">
            How We Use Your Information
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            We use the information we collect to:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-sm leading-relaxed text-slate-600">
            <li>Process transactions and deliver digital products you purchase.</li>
            <li>
              Provide, maintain, and improve our marketplace services.
            </li>
            <li>
              Personalize your experience with relevant product recommendations.
            </li>
            <li>
              Communicate with you about orders, updates, and promotional
              offers (with your consent).
            </li>
            <li>
              Detect, prevent, and address fraud, abuse, and security issues.
            </li>
            <li>
              Comply with legal obligations and enforce our Terms of Service.
            </li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900">Data Sharing</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            We do not sell your personal information. We may share your data in
            the following limited circumstances:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-sm leading-relaxed text-slate-600">
            <li>
              <strong>With Sellers:</strong> When you purchase a digital product,
              we share necessary order details with the seller to fulfill your
              purchase. Sellers do not receive your payment information.
            </li>
            <li>
              <strong>Service Providers:</strong> We work with trusted
              third-party services for payment processing, analytics, email
              delivery, and hosting.
            </li>
            <li>
              <strong>Legal Requirements:</strong> We may disclose information if
              required by law, regulation, or valid legal process.
            </li>
            <li>
              <strong>Business Transfers:</strong> In the event of a merger,
              acquisition, or sale of assets, your information may be
              transferred as part of that transaction.
            </li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900">Cookies</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            We use cookies and similar tracking technologies to enhance your
            experience on our platform. These include:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-sm leading-relaxed text-slate-600">
            <li>
              <strong>Essential Cookies:</strong> Required for core
              functionality such as authentication and cart management.
            </li>
            <li>
              <strong>Analytics Cookies:</strong> Help us understand how users
              interact with our platform so we can improve our services.
            </li>
            <li>
              <strong>Preference Cookies:</strong> Remember your settings and
              preferences for a personalized experience.
            </li>
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            You can manage your cookie preferences through your browser settings.
            Disabling certain cookies may affect the functionality of our
            platform.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900">
            Data Security
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            We implement industry-standard security measures to protect your
            personal data, including encryption in transit (TLS/SSL) and at rest,
            access controls, and regular security audits. While we strive to
            protect your information, no method of transmission over the Internet
            is 100% secure, and we cannot guarantee absolute security.
          </p>
          <h3 className="mt-4 text-base font-medium text-slate-900">
            Data Retention
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            We retain your personal data only for as long as necessary to fulfill
            the purposes described in this policy, unless a longer retention
            period is required by law. Account data is retained for the duration
            of your account and for up to 30 days after deletion. Transaction
            records are retained for up to 7 years for tax and legal compliance.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900">Your Rights</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            In accordance with GDPR and applicable data protection laws, you
            have the following rights:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-sm leading-relaxed text-slate-600">
            <li>
              <strong>Right to Access:</strong> Request a copy of the personal
              data we hold about you.
            </li>
            <li>
              <strong>Right to Rectification:</strong> Request correction of any
              inaccurate or incomplete data.
            </li>
            <li>
              <strong>Right to Delete:</strong> Request deletion of your personal
              data. We will comply unless we are legally required to retain it.
            </li>
            <li>
              <strong>Right to Restrict Processing:</strong> Request that we
              limit how we use your data.
            </li>
            <li>
              <strong>Right to Data Portability:</strong> Receive your data in a
              structured, commonly used format.
            </li>
            <li>
              <strong>Right to Object:</strong> Object to the processing of your
              data for marketing or profiling purposes.
            </li>
            <li>
              <strong>Right to Withdraw Consent:</strong> Withdraw your consent
              at any time where processing is based on consent.
            </li>
          </ul>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            To exercise any of these rights, please contact us using the details
            below. We will respond to your request within 30 days.
          </p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-semibold text-slate-900">Contact Us</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            If you have any questions about this Privacy Policy or wish to
            exercise your data rights, please contact us at:
          </p>
          <div className="mt-3 text-sm leading-relaxed text-slate-600">
            <p>
              <strong>Email:</strong> privacy@zivowan.com
            </p>
            <p className="mt-1">
              <strong>Address:</strong> Zivowan Inc., Data Protection Office
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
