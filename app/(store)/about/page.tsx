import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Accessibility,
  ShieldCheck,
  Users,
  BadgeCheck,
  Download,
  Stethoscope,
  LayoutGrid,
  Package,
  Heart,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Zivowan — the mental health digital marketplace making therapy tools, worksheets, and professional resources accessible to everyone.",
};

const values = [
  {
    icon: Accessibility,
    title: "Accessibility",
    description:
      "Mental health resources should be available to everyone, regardless of location or budget. We offer free and affordable tools alongside premium content.",
    color: "text-blue-500",
    bg: "bg-blue-500/10",
  },
  {
    icon: BadgeCheck,
    title: "Quality",
    description:
      "Every resource on our platform is reviewed by licensed professionals. We maintain rigorous standards so therapists and individuals can trust what they find.",
    color: "text-amber-500",
    bg: "bg-amber-500/10",
  },
  {
    icon: Users,
    title: "Community",
    description:
      "We bring together therapists, counselors, and wellness creators to share knowledge and support one another in improving mental health outcomes.",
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
  { icon: Stethoscope, value: "4,800+", label: "Therapists" },
  { icon: LayoutGrid, value: "10", label: "Categories" },
];

const team = [
  {
    name: "Dr. Sarah Mitchell",
    role: "Co-Founder & Clinical Director",
    initials: "SM",
    color: "bg-blue-600",
    bio: "Licensed clinical psychologist with 15 years of experience specializing in CBT and digital therapeutics.",
  },
  {
    name: "James Okoro",
    role: "Co-Founder & CEO",
    initials: "JO",
    color: "bg-amber-600",
    bio: "Former health-tech product lead who saw first-hand how difficult it was for therapists to find quality digital tools.",
  },
  {
    name: "Dr. Priya Sharma",
    role: "Head of Content & Review",
    initials: "PS",
    color: "bg-violet-600",
    bio: "Psychiatrist and published researcher ensuring every resource on the platform meets clinical standards.",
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
              Making Mental Health Resources{" "}
              <span className="gradient-text">Accessible to Everyone</span>
            </h1>
            <p className="text-slate-400 mt-4 text-sm sm:text-base max-w-2xl mx-auto">
              Zivowan is a curated digital marketplace connecting mental health
              professionals and individuals with the therapy tools, worksheets,
              and resources they need — all in one place.
            </p>
          </div>
        </div>
      </section>

      {/* Mission Statement */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="animate-fade-in-up max-w-3xl mx-auto text-center">
            <h2 className="text-lg font-bold text-slate-900 mb-4">
              Why Zivowan Exists
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Millions of people struggle with mental health challenges every
              day, yet quality digital resources remain scattered, hard to find,
              and often prohibitively expensive. Zivowan was built to change
              that. We believe that by bringing together the best therapy
              worksheets, CBT workbooks, meditation guides, and professional
              tools into a single curated marketplace, we can help therapists
              work more effectively and empower individuals on their mental
              health journey.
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
                  Zivowan was founded by a team of mental health professionals
                  and technologists who saw a critical gap: therapists were
                  spending hours creating worksheets from scratch, while
                  individuals seeking self-help resources had no reliable way to
                  find evidence-based tools.
                </p>
                <p>
                  What started as a small library of CBT worksheets shared among
                  colleagues quickly grew into something bigger. Clinicians from
                  around the world began contributing their best resources, and
                  the demand for a centralized, quality-controlled platform
                  became undeniable.
                </p>
                <p>
                  Today, Zivowan serves thousands of therapists and individuals
                  across multiple countries. Every resource on our platform is
                  reviewed by licensed professionals, ensuring that what you
                  download is grounded in clinical best practices.
                </p>
              </div>
            </div>
            <div className="animate-fade-in-up">
              <div className="premium-card rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-8 text-center">
                <p className="text-amber-400 text-xs font-semibold uppercase tracking-wider mb-2">
                  Our Promise
                </p>
                <p className="text-white text-lg font-semibold leading-snug">
                  &ldquo;Every resource on Zivowan is reviewed by licensed
                  clinicians so you can trust what you find.&rdquo;
                </p>
                <div className="mt-4 h-px w-16 bg-amber-500/40 mx-auto" />
                <p className="text-slate-500 text-xs mt-3">
                  Clinician-reviewed. Evidence-based. Always.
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
              Zivowan by the Numbers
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
                Join 4,800+ mental health professionals selling therapy
                worksheets, workbooks, and digital resources on Zivowan. Keep
                80% of every sale — we handle payments and delivery.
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
