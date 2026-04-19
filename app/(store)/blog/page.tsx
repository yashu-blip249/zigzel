import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Clock, Calendar, BookOpen, Mail } from "lucide-react";
import { blogPosts } from "./posts";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Mental health resources, insights, and expert guidance for therapists, counselors, and individuals seeking personal growth.",
};

const categoryColors: Record<string, { bg: string; text: string }> = {
  "Professional Tools": { bg: "bg-amber-500/15", text: "text-amber-500" },
  "Anxiety & Stress": { bg: "bg-rose-500/15", text: "text-rose-500" },
  "Journals & Workbooks": { bg: "bg-violet-500/15", text: "text-violet-500" },
  "Meditation & Mindfulness": {
    bg: "bg-emerald-500/15",
    text: "text-emerald-500",
  },
  "Self-Care & Growth": { bg: "bg-sky-500/15", text: "text-sky-500" },
};

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 py-20">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/10 px-4 py-1.5 text-sm font-medium text-amber-400 mb-6">
            <BookOpen className="h-4 w-4" />
            Zivowan Blog
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Mental Health Resources & Insights
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-300">
            Evidence-based articles, practical strategies, and professional
            guidance to support your mental health journey.
          </p>
        </div>
      </section>

      {/* Blog Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {blogPosts.map((post) => {
            const colors = categoryColors[post.category] ?? {
              bg: "bg-amber-500/15",
              text: "text-amber-500",
            };

            return (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:border-slate-300 hover:shadow-lg"
              >
                <div className="mb-4">
                  <span
                    className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${colors.bg} ${colors.text}`}
                  >
                    {post.category}
                  </span>
                </div>

                <h2 className="mb-2 text-xl font-bold text-slate-900 group-hover:text-amber-600 transition-colors">
                  {post.title}
                </h2>

                <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-slate-600">
                  {post.excerpt}
                </p>

                <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {post.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {post.readTime}
                    </span>
                  </div>
                  <span className="flex items-center gap-1 text-xs font-semibold text-amber-600 group-hover:gap-2 transition-all">
                    Read More
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-16">
          <div className="mx-auto max-w-2xl rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-8 text-center sm:p-12">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10">
              <Mail className="h-6 w-6 text-amber-400" />
            </div>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Stay in the Loop
            </h2>
            <p className="mt-2 text-slate-300">
              Get the latest mental health resources, worksheets, and
              professional insights delivered to your inbox.
            </p>
            <form
              action="#"
              className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center"
            >
              <input
                type="email"
                placeholder="Enter your email"
                className="rounded-xl border border-slate-600 bg-slate-800 px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 sm:w-72"
              />
              <button
                type="submit"
                className="rounded-xl bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-amber-400"
              >
                Subscribe
              </button>
            </form>
            <p className="mt-3 text-xs text-slate-400">
              No spam, ever. Unsubscribe anytime.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
