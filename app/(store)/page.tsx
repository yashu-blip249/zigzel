import Link from "next/link";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import { generateOrganizationSchema, generateWebSiteSchema } from "@/lib/seo";
import { ProductCard } from "@/components/product-card";
import {
  ArrowRight,
  Star,
  TrendingUp,
  Clock,
  Sparkles,
  Tag,
  ClipboardList,
  BookOpen,
  Flower2,
  Wind,
  Sun,
  Shield,
  Sprout,
  Briefcase,
  Heart,
  Package,
  Percent,
} from "lucide-react";

async function getFeaturedProducts() {
  try {
    return await db.product.findMany({
      where: { status: "PUBLISHED", isFeatured: true },
      include: { category: true },
      take: 8,
      orderBy: { downloadCount: "desc" },
    });
  } catch {
    return [];
  }
}

async function getTherapyWorksheets() {
  try {
    return await db.product.findMany({
      where: {
        status: "PUBLISHED",
        category: { slug: "therapy-worksheets" },
      },
      include: { category: true },
      take: 6,
      orderBy: { downloadCount: "desc" },
    });
  } catch {
    return [];
  }
}

async function getBestSellingWorkbooks() {
  try {
    return await db.product.findMany({
      where: {
        status: "PUBLISHED",
        category: { slug: "journals-workbooks" },
      },
      include: { category: true },
      take: 6,
      orderBy: { downloadCount: "desc" },
    });
  } catch {
    return [];
  }
}

async function getNewArrivals() {
  try {
    return await db.product.findMany({
      where: { status: "PUBLISHED" },
      include: { category: true },
      take: 6,
      orderBy: { createdAt: "desc" },
    });
  } catch {
    return [];
  }
}

async function getProfessionalTools() {
  try {
    return await db.product.findMany({
      where: {
        status: "PUBLISHED",
        category: { slug: "professional-tools" },
      },
      include: { category: true },
      take: 6,
      orderBy: { downloadCount: "desc" },
    });
  } catch {
    return [];
  }
}

async function getSelfHelpProducts() {
  try {
    return await db.product.findMany({
      where: {
        status: "PUBLISHED",
        category: { slug: { in: ["journals-workbooks", "self-care-growth", "meditation-mindfulness"] } },
      },
      include: { category: true },
      take: 6,
      orderBy: { downloadCount: "desc" },
    });
  } catch {
    return [];
  }
}

async function getCategories() {
  try {
    return await db.category.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { products: { where: { status: "PUBLISHED" } } } } },
    });
  } catch {
    return [];
  }
}

const categoryIcons: Record<string, typeof ClipboardList> = {
  "therapy-worksheets": ClipboardList,
  "journals-workbooks": BookOpen,
  "meditation-mindfulness": Flower2,
  "anxiety-stress": Wind,
  "depression-mood": Sun,
  "trauma-ptsd": Shield,
  "self-care-growth": Sprout,
  "professional-tools": Briefcase,
  "relationship-social": Heart,
  "children-teens": Sparkles,
};

const categoryColors: Record<string, string> = {
  "therapy-worksheets": "bg-blue-50 text-blue-600 border-blue-200",
  "journals-workbooks": "bg-amber-50 text-amber-600 border-amber-200",
  "meditation-mindfulness": "bg-violet-50 text-violet-600 border-violet-200",
  "anxiety-stress": "bg-teal-50 text-teal-600 border-teal-200",
  "depression-mood": "bg-orange-50 text-orange-600 border-orange-200",
  "trauma-ptsd": "bg-slate-100 text-slate-600 border-slate-300",
  "self-care-growth": "bg-green-50 text-green-600 border-green-200",
  "professional-tools": "bg-gray-50 text-gray-600 border-gray-200",
  "relationship-social": "bg-pink-50 text-pink-600 border-pink-200",
  "children-teens": "bg-sky-50 text-sky-600 border-sky-200",
};

const categoryCardBg: Record<string, string> = {
  "therapy-worksheets": "from-blue-600 to-indigo-600",
  "journals-workbooks": "from-amber-500 to-orange-500",
  "meditation-mindfulness": "from-purple-600 to-violet-500",
  "anxiety-stress": "from-teal-500 to-cyan-500",
  "depression-mood": "from-pink-500 to-orange-400",
  "trauma-ptsd": "from-slate-700 to-slate-900",
  "self-care-growth": "from-green-500 to-emerald-500",
  "professional-tools": "from-slate-600 to-gray-700",
  "relationship-social": "from-pink-500 to-rose-500",
  "children-teens": "from-sky-400 to-indigo-500",
};

export default async function HomePage() {
  const [featured, therapyWorksheets, workbooks, newArrivals, professionalTools, selfHelp, categories] = await Promise.all([
    getFeaturedProducts(),
    getTherapyWorksheets(),
    getBestSellingWorkbooks(),
    getNewArrivals(),
    getProfessionalTools(),
    getSelfHelpProducts(),
    getCategories(),
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(generateOrganizationSchema()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(generateWebSiteSchema()) }} />

      {/* Hero Banner */}
      <section className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full blur-[150px]" />
          <div className="absolute bottom-0 right-1/3 w-64 h-64 bg-violet-500 rounded-full blur-[120px]" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-500/10 border border-blue-500/20 px-3 py-1 text-xs text-blue-400 font-medium mb-3">
                <Sparkles className="h-3 w-3" />
                The Mental Health Marketplace
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
                Digital Tools for Mental Health Professionals & Self-Help
              </h1>
              <p className="text-slate-400 mt-1.5 text-sm max-w-md">
                Therapy worksheets, CBT workbooks, meditation guides, and professional resources. Created by clinicians, for clinicians and individuals.
              </p>
              <div className="mt-4 flex items-center gap-3">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
                >
                  Browse Resources <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <span className="text-slate-500 text-xs">Free instant delivery on all products</span>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 sm:gap-6 text-center shrink-0 w-full sm:w-auto">
              <div>
                <p className="text-xl sm:text-2xl font-bold text-white">30+</p>
                <p className="text-[10px] sm:text-[11px] text-slate-500 uppercase tracking-wider">Products</p>
              </div>
              <div className="border-l border-white/10 pl-4 sm:pl-0 sm:border-0">
                <p className="text-xl sm:text-2xl font-bold text-white">50k+</p>
                <p className="text-[10px] sm:text-[11px] text-slate-500 uppercase tracking-wider">Downloads</p>
              </div>
              <div className="border-l border-white/10 pl-4 sm:pl-0 sm:border-0">
                <p className="text-xl sm:text-2xl font-bold text-white">4,800+</p>
                <p className="text-[10px] sm:text-[11px] text-slate-500 uppercase tracking-wider">Therapists</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category pills */}
      {categories.length > 0 && (
        <section className="bg-white border-b border-slate-100">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
              <Link
                href="/shop"
                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-slate-900 text-white"
              >
                All Products
              </Link>
              {categories.map((cat) => {
                const colorClass = categoryColors[cat.slug] || "bg-slate-50 text-slate-600 border-slate-200";
                return (
                  <Link
                    key={cat.id}
                    href={`/shop?category=${cat.slug}`}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-colors hover:shadow-sm ${colorClass}`}
                  >
                    {cat.icon && <span>{cat.icon}</span>} {cat.name}
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Popular Therapy Worksheets */}
      {therapyWorksheets.length > 0 && (
        <section className="bg-white py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-blue-500" />
                <h2 className="text-lg font-bold text-slate-900">Popular Therapy Worksheets</h2>
              </div>
              <Link href="/shop?category=therapy-worksheets" className="text-xs font-semibold text-amber-600 hover:text-amber-700 flex items-center gap-1">
                See all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
              {therapyWorksheets.map((product) => (
                <div key={product.id} className="shrink-0 w-[220px] sm:w-[240px]">
                  <ProductCard product={product as never} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Best-Selling Workbooks */}
      {workbooks.length > 0 && (
        <section className="bg-slate-50 py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-amber-500" />
                <h2 className="text-lg font-bold text-slate-900">Best-Selling Workbooks</h2>
              </div>
              <Link href="/shop?category=journals-workbooks" className="text-xs font-semibold text-amber-600 hover:text-amber-700 flex items-center gap-1">
                See all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
              {workbooks.map((product) => (
                <div key={product.id} className="shrink-0 w-[220px] sm:w-[240px]">
                  <ProductCard product={product as never} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="bg-white py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-violet-500" />
                <h2 className="text-lg font-bold text-slate-900">New Arrivals</h2>
              </div>
              <Link href="/shop?sort=newest" className="text-xs font-semibold text-amber-600 hover:text-amber-700 flex items-center gap-1">
                See all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {newArrivals.map((product) => (
                <ProductCard key={product.id} product={product as never} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* For Therapists & Counselors */}
      {professionalTools.length > 0 && (
        <section className="bg-slate-50 py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Briefcase className="h-5 w-5 text-slate-600" />
                <h2 className="text-lg font-bold text-slate-900">For Therapists & Counselors</h2>
              </div>
              <Link href="/shop?category=professional-tools" className="text-xs font-semibold text-amber-600 hover:text-amber-700 flex items-center gap-1">
                See all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
              {professionalTools.map((product) => (
                <div key={product.id} className="shrink-0 w-[220px] sm:w-[240px]">
                  <ProductCard product={product as never} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* For Self-Help */}
      {selfHelp.length > 0 && (
        <section className="bg-white py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Sprout className="h-5 w-5 text-green-500" />
                <h2 className="text-lg font-bold text-slate-900">For Self-Help</h2>
              </div>
              <Link href="/shop?category=self-care-growth" className="text-xs font-semibold text-amber-600 hover:text-amber-700 flex items-center gap-1">
                See all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
              {selfHelp.map((product) => (
                <div key={product.id} className="shrink-0 w-[220px] sm:w-[240px]">
                  <ProductCard product={product as never} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Browse by Category */}
      {categories.length > 0 && (
        <section className="bg-slate-50 py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-900">Browse by Category</h2>
              <Link href="/shop" className="text-xs font-semibold text-amber-600 hover:text-amber-700 flex items-center gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {categories.map((cat) => {
                const Icon = categoryIcons[cat.slug] || Package;
                const bgGradient = categoryCardBg[cat.slug] || "from-gray-700 to-gray-500";
                return (
                  <Link key={cat.id} href={`/shop?category=${cat.slug}`} className="group">
                    <div className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${bgGradient} p-5 text-white hover:shadow-lg transition-shadow`}>
                      <Icon className="h-8 w-8 mb-3 opacity-80 group-hover:scale-110 transition-transform" />
                      <h3 className="font-semibold text-sm">{cat.name}</h3>
                      <p className="text-[11px] text-white/60 mt-0.5">{cat._count.products} products</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Sell Your Resources CTA */}
      <section className="bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl bg-slate-900 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white">Sell your therapy worksheets & mental health resources</h2>
              <p className="text-slate-400 text-sm mt-1">
                Join 4,800+ mental health professionals. Keep 80% of every sale. We handle payments and delivery.
              </p>
            </div>
            <Link
              href="/sell/apply"
              className="shrink-0 inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold px-6 py-2.5 rounded-full transition-colors"
            >
              Apply to Sell <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
