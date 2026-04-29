import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Accessibility,
  ShieldCheck,
  Users,
  BadgeCheck,
  Download,
  Palette,
  LayoutGrid,
  Package,
  Heart,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Zigzel — the print-on-demand marketplace connecting independent artists with customers who love custom products.",
};

const values = [
  {
    icon: Accessibility,
    title: "Accessibility",
    description:
      "Custom products should be available to everyone, regardless of location or budget. We offer affordable designs alongside premium collections.",
    color: "text-blue-500",
    bg: "bg-blue-500/10",
  },
  {
    icon: BadgeCheck,
    title: "Quality",
    description:
      "Every product on our platform is reviewed for quality and print readiness. We maintain rigorous standards so customers can trust what they order.",
    color: "text-amber-500",
    bg: "bg-amber-500/10",
  },
  {
    icon: Users,
    title: "Community",
    description:
      "We bring together artists, designers, and creators to share inspiration and support one another in building successful POD businesses.",
    color: "text-violet-500",
    bg: "bg-violet-500/10",
  },
  {
    icon: ShieldCheck,
    title: "Privacy",
    description:
      "Your data stays yours. We never sell personal information and follow strict security protocols to protect every user on our platform.",
    color: "text-emerald-500",
    bg: "bg-emerald-500/10",
  },
];

const stats = [
  { icon: Package, value: "30+", label: "Products" },
  { icon: Download, value: "50k+", label: "Downloads" },
  { icon: Palette, value: "4,800+", label: "Creators" },
  { icon: LayoutGrid, value: "10", label: "Categories" },
];

const team = [
  {
    name: "Sarah Mitchell",
    role: "Co-Founder & Creative Director",
    initials: "SM",
    color: "bg-blue-600",
    bio: "Award-winning designer with 15 years of experience in print production and brand identity.",
  },
  {
    name: "James Okoro",
    role: "Co-Founder & CEO",
    initials: "JO",
    color: "bg-amber-600",
    bio: "Former e-commerce product lead who saw first-hand how difficult it was for independent artists to launch POD businesses.",
  },
  {
    name: "Priya Sharma",
    role: "Head of Product & Quality",
    initials: "PS",
    color: "bg-violet-600",
    bio: "Print production expert ensuring every product on the platform meets quality and fulfillment standards.",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500 rounded-full blur-[150px]" />
          <div className="absolute bottom-0 right-1/3 w-64 h-64 bg-violet-500 rounded-full blur-[120px]" />
        </div>
        <div className="noise-overlay" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
          <div className="animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/10 border border-amber-500/20 px-3 py-1 text-xs text-amber-400 font-medium mb-4">
              <Heart className="h-3 w-3" />
              Our Mission
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight max-w-3xl mx-auto">
              Custom Products from{" "}
              <span className="gradient-text">Independent Artists</span>
            </h1>
            <p className="text-slate-400 mt-4 text-sm sm:text-base max-w-2xl mx-auto">
              Zigzel is a curated print-on-demand marketplace connecting
              independent artists and creators with customers who love unique,
              custom-designed products — all in one place.
            </p>
          </div>
        </div>
      </section>

      {/* Mission Statement */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="animate-fade-in-up max-w-3xl mx-auto text-center">
            <h2 className="text-lg font-bold text-slate-900 mb-4">
              Why Zigzel Exists
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Independent artists and designers create amazing work every day,
              yet turning those designs into real products remains complicated
              and expensive. Zigzel was built to change that. We believe
              that by bringing together the best print-on-demand products,
              custom designs, and creative tools into a single curated
              marketplace, we can help artists monetize their work and connect
              customers with unique, high-quality products.
            </p>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="bg-slate-50 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div className="animate-fade-in-up">
              <h2 className="text-lg font-bold text-slate-900 mb-4">
                Our Story
              </h2>
              <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
                <p>
                  Zigzel was founded by a team of designers and technologists
                  who saw a critical gap: talented artists were struggling to
                  turn their designs into real products, while customers had no
                  reliable way to find unique, high-quality POD items.
                </p>
                <p>
                  What started as a small collection of custom designs shared
                  among friends quickly grew into something bigger. Artists from
                  around the world began contributing their best work, and the
                  demand for a centralized, quality-controlled platform became
                  undeniable.
                </p>
                <p>
                  Today, Zigzel serves thousands of creators and customers
                  across multiple countries. Every product on our platform is
                  reviewed for quality and print readiness, ensuring that what
                  you order meets the highest standards.
                </p>
              </div>
            </div>
            <div className="animate-fade-in-up">
              <div className="premium-card rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-8 text-center">
                <p className="text-amber-400 text-xs font-semibold uppercase tracking-wider mb-2">
                  Our Promise
                </p>
                <p className="text-white text-lg font-semibold leading-snug">
                  &ldquo;Every product on Zigzel is reviewed for quality
                  so you can trust what you order.&rdquo;
                </p>
                <div className="mt-4 h-px w-16 bg-amber-500/40 mx-auto" />
                <p className="text-slate-500 text-xs mt-3">
                  Quality-reviewed. Artist-made. Always.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-lg font-bold text-slate-900">
              What We Stand For
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Four principles that guide everything we do.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {values.map((v) => (
              <div
                key={v.title}
                className="premium-card rounded-2xl border border-slate-100 p-6 text-center hover:shadow-md transition-shadow animate-fade-in-up"
              >
                <div
                  className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${v.bg} mb-4`}
                >
                  <v.icon className={`h-6 w-6 ${v.color}`} />
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-2">
                  {v.title}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {v.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 py-12 sm:py-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-amber-500 rounded-full blur-[200px]" />
        </div>
        <div className="noise-overlay" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-lg font-bold text-white">
              Zigzel by the Numbers
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Growing every day thanks to our community of creators and users.
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className="glass rounded-2xl p-6 text-center animate-fade-in-up"
              >
                <s.icon className="h-5 w-5 text-amber-400 mx-auto mb-3" />
                <p className="text-2xl sm:text-3xl font-bold text-white">
                  {s.value}
                </p>
                <p className="text-[11px] text-slate-400 uppercase tracking-wider mt-1">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-lg font-bold text-slate-900">
              Meet the Team
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              The people behind the platform.
            </p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {team.map((member) => (
              <div
                key={member.name}
                className="premium-card rounded-2xl border border-slate-100 p-6 text-center hover:shadow-md transition-shadow animate-fade-in-up"
              >
                <div
                  className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${member.color} text-white text-xl font-bold mb-4`}
                >
                  {member.initials}
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  {member.name}
                </h3>
                <p className="text-xs text-amber-600 font-medium mt-0.5">
                  {member.role}
                </p>
                <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                  {member.bio}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA - Sell on the Platform */}
      <section className="bg-slate-50 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-8 sm:p-12 text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-1/4 w-64 h-64 bg-amber-500 rounded-full blur-[120px]" />
            </div>
            <div className="noise-overlay" />
            <div className="relative">
              <h2 className="text-lg sm:text-xl font-bold text-white mb-2">
                Share your expertise with the world
              </h2>
              <p className="text-sm text-slate-400 max-w-lg mx-auto">
                Join 4,800+ independent artists selling custom designs,
                print-on-demand products, and creative assets on Zigzel. Keep
                80% of every sale — we handle payments and fulfillment.
              </p>
              <div className="mt-6">
                <Link
                  href="/sell/apply"
                  className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold px-6 py-2.5 rounded-full transition-colors"
                >
                  Apply to Sell <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
