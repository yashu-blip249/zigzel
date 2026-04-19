import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  Clock,
  Calendar,
  Share2,
  MessageCircle,
  Globe,
  LinkIcon,
  ShoppingBag,
} from "lucide-react";
import { blogPosts } from "../posts";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    return { title: "Post Not Found" };
  }

  return {
    title: post.title,
    description: post.excerpt,
  };
}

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

function renderContent(content: string) {
  const blocks = content.split("\n\n");

  return blocks.map((block, i) => {
    if (block.startsWith("### ")) {
      return (
        <h3
          key={i}
          className="mb-3 mt-8 text-lg font-bold text-slate-900"
        >
          {block.replace("### ", "")}
        </h3>
      );
    }
    if (block.startsWith("## ")) {
      return (
        <h2
          key={i}
          className="mb-4 mt-10 text-2xl font-bold text-slate-900"
        >
          {block.replace("## ", "")}
        </h2>
      );
    }
    return (
      <p key={i} className="mb-4 leading-relaxed text-slate-700">
        {block}
      </p>
    );
  });
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    notFound();
  }

  const colors = categoryColors[post.category] ?? {
    bg: "bg-amber-500/15",
    text: "text-amber-500",
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <section className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 py-12">
        <div className="mx-auto max-w-4xl px-4">
          <Link
            href="/blog"
            className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 transition-colors hover:text-amber-400"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Blog
          </Link>

          <div className="mb-4">
            <span
              className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${colors.bg} ${colors.text}`}
            >
              {post.category}
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {post.title}
          </h1>

          <div className="mt-4 flex items-center gap-4 text-sm text-slate-400">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              {post.date}
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {post.readTime} read
            </span>
          </div>
        </div>
      </section>

      {/* Article Content */}
      <article className="mx-auto max-w-4xl px-4 py-12">
        <div className="prose-slate max-w-none text-base sm:text-lg">
          {renderContent(post.content)}
        </div>

        {/* Share */}
        <div className="mt-12 flex items-center gap-4 border-t border-slate-200 pt-8">
          <span className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Share2 className="h-4 w-4" />
            Share this article
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:bg-amber-500/15 hover:text-amber-600"
              aria-label="Share via message"
            >
              <MessageCircle className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:bg-amber-500/15 hover:text-amber-600"
              aria-label="Share on web"
            >
              <Globe className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:bg-amber-500/15 hover:text-amber-600"
              aria-label="Copy link"
            >
              <LinkIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Related Products CTA */}
        <div className="mt-12 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-8 sm:p-10">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-xl font-bold text-white">
                Explore Related Resources
              </h3>
              <p className="mt-1 text-sm text-slate-300">
                Browse professionally designed {post.category.toLowerCase()}{" "}
                worksheets, guides, and digital tools in our shop.
              </p>
            </div>
            <Link
              href={`/shop?category=${post.categorySlug}`}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-amber-400"
            >
              <ShoppingBag className="h-4 w-4" />
              Browse Shop
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
