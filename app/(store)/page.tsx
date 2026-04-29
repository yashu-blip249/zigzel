import Link from "next/link";
import { db } from "@/lib/db";
import { generateOrganizationSchema, generateWebSiteSchema } from "@/lib/seo";
import { ProductCard } from "@/components/product-card";
import {
  ArrowRight,
  Star,
  TrendingUp,
  Sparkles,
  Shirt,
  Coffee,
  Smartphone,
  Image,
  Sticker,
  Frame,
  ShoppingBag,
  Palette,
  Box,
  Lamp,
  Watch,
  Truck,
  ShieldCheck,
  Paintbrush,
  Package,
} from "lucide-react";

async function getFeaturedProducts() {
  try {
    return await db.product.findMany({
      where: { status: "PUBLISHED", isFeatured: true },
      include: { category: true },
      take: 8,
      orderBy: { salesCount: "desc" },
    });
  } catch {
    return [];
  }
}

async function getTrendingProducts() {
  try {
    return await db.product.findMany({
      where: { status: "PUBLISHED" },
      include: { category: true },
      take: 6,
      orderBy: { salesCount: "desc" },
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

async function getProductsByCategory(slug: string) {
  try {
    return await db.product.findMany({
      where: { status: "PUBLISHED", category: { slug } },
      include: { category: true },
      take: 6,
      orderBy: { salesCount: "desc" },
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

const categoryIcons: Record<string, typeof Shirt> = {
  "t-shirts": Shirt,
  "hoodies": Shirt,
  "mugs": Coffee,
  "phone-cases": Smartphone,
  "posters-art": Image,
  "stickers": Sticker,
  "canvas-prints": Frame,
  "tote-bags": ShoppingBag,
  "3d-designs": Box,
  "home-decor": Lamp,
  "accessories": Watch,
  "all-over-prints": Palette,
};

const categoryColors: Record<string, string> = {
  "t-shirts": "bg-blue-50 text-blue-600 border-blue-200",
  "hoodies": "bg-indigo-50 text-indigo-600 border-indigo-200",
  "mugs": "bg-amber-50 text-amber-600 border-amber-200",
  "phone-cases": "bg-violet-50 text-violet-600 border-violet-200",
  "posters-art": "bg-rose-50 text-rose-600 border-rose-200",
  "stickers": "bg-green-50 text-green-600 border-green-200",
  "canvas-prints": "bg-orange-50 text-orange-600 border-orange-200",
  "tote-bags": "bg-teal-50 text-teal-600 border-teal-200",
  "3d-designs": "bg-cyan-50 text-cyan-600 border-cyan-200",
  "home-decor": "bg-pink-50 text-pink-600 border-pink-200",
  "accessories": "bg-slate-100 text-slate-600 border-slate-300",
};

const categoryCardBg: Record<string, string> = {
  "t-shirts": "from-blue-600 to-indigo-600",
  "hoodies": "from-indigo-600 to-purple-600",
  "mugs": "from-amber-500 to-orange-500",
  "phone-cases": "from-violet-600 to-purple-500",
  "posters-art": "from-rose-500 to-pink-500",
  "stickers": "from-green-500 to-emerald-500",
  "canvas-prints": "from-orange-500 to-red-500",
  "tote-bags": "from-teal-500 to-cyan-500",
  "3d-designs": "from-cyan-500 to-blue-500",
  "home-decor": "from-pink-500 to-rose-500",
  "accessories": "from-slate-600 to-gray-700",
};

export default async function HomePage() {
  const [featured, trending, newArrivals, tshirts, mugs, posters, categories] = await Promise.all([
    getFeaturedProducts(),
    getTrendingProducts(),
    getNewArrivals(),
    getProductsByCategory("t-shirts"),
    getProductsByCategory("mugs"),
    getProductsByCategory("posters-art"),
    getCategories(),
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(generateOrganizationSchema()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(generateWebSiteSchema()) }} />

      {/* Hero Banner */}
      <section className="bg-gradient-to-r from-violet-950 via-purple-900 to-pink-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-15">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-pink-500 rounded-full blur-[150px]" />
          <div className="absolute bottom-0 right-1/3 w-64 h-64 bg-violet-400 rounded-full blur-[120px]" />
          <div className="absolute top-1/2 right-1/4 w-72 h-72 bg-blue-500 rounded-full blur-[130px]" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-8">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/10 border border-pink-500/20 px-3 py-1 text-xs text-pink-300 font-medium mb-4">
                <Sparkles className="h-3 w-3" />
                Print-on-Demand Marketplace
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white leading-tight">
                Your Designs on<br />
                <span className="bg-gradient-to-r from-pink-400 to-amber-400 bg-clip-text text-transparent">
                  Everything You Imagine
                </span>
              </h1>
              <p className="text-purple-200 mt-3 text-sm sm:text-base max-w-lg">
                T-shirts, mugs, phone cases, posters, stickers, 3D prints & more.
                Upload your art, we handle printing & shipping worldwide.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-1.5 bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 text-white text-sm font-semibold px-6 py-3 rounded-full transition-all shadow-lg shadow-pink-500/25"
                >
                  Explore Products <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/sell/apply"
                  className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold px-6 py-3 rounded-full transition-colors border border-white/20"
                >
                  <Paintbrush className="h-3.5 w-3.5" /> Start Selling
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-6 sm:gap-8 text-center shrink-0 w-full sm:w-auto">
              <div>
                <p className="text-2xl sm:text-3xl font-bold text-white">50+</p>
                <p className="text-[10px] sm:text-[11px] text-purple-300 uppercase tracking-wider">Product Types</p>
              </div>
              <div className="border-l border-white/10 pl-4 sm:pl-0 sm:border-0">
                <p className="text-2xl sm:text-3xl font-bold text-white">10k+</p>
                <p className="text-[10px] sm:text-[11px] text-purple-300 uppercase tracking-wider">Designs</p>
              </div>
              <div className="border-l border-white/10 pl-4 sm:pl-0 sm:border-0">
                <p className="text-2xl sm:text-3xl font-bold text-white">150+</p>
                <p className="text-[10px] sm:text-[11px] text-purple-300 uppercase tracking-wider">Countries</p>
              </div>
            </div>
          </div>

          {/* Trust badges */}
          <div className="mt-8 flex flex-wrap items-center gap-6 text-purple-300 text-xs">
            <div className="flex items-center gap-1.5">
              <Truck className="h-4 w-4" /> Free shipping on $50+
            </div>
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4" /> Quality guaranteed
            </div>
            <div className="flex items-center gap-1.5">
              <Paintbrush className="h-4 w-4" /> Made to order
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

      {/* Featured Products */}
      {featured.length > 0 && (
        <section className="bg-white py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-pink-500" />
                <h2 className="text-xl font-bold text-slate-900">Featured Designs</h2>
              </div>
              <Link href="/shop?sort=featured" className="text-xs font-semibold text-violet-600 hover:text-violet-700 flex items-center gap-1">
                See all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product as never} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Trending T-Shirts */}
      {tshirts.length > 0 && (
        <section className="bg-slate-50 py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Shirt className="h-5 w-5 text-blue-500" />
                <h2 className="text-xl font-bold text-slate-900">Trending T-Shirts</h2>
              </div>
              <Link href="/shop?category=t-shirts" className="text-xs font-semibold text-violet-600 hover:text-violet-700 flex items-center gap-1">
                See all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
              {tshirts.map((product) => (
                <div key={product.id} className="shrink-0 w-[220px] sm:w-[260px]">
                  <ProductCard product={product as never} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Custom Mugs */}
      {mugs.length > 0 && (
        <section className="bg-white py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Coffee className="h-5 w-5 text-amber-500" />
                <h2 className="text-xl font-bold text-slate-900">Custom Mugs & Drinkware</h2>
              </div>
              <Link href="/shop?category=mugs" className="text-xs font-semibold text-violet-600 hover:text-violet-700 flex items-center gap-1">
                See all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
              {mugs.map((product) => (
                <div key={product.id} className="shrink-0 w-[220px] sm:w-[260px]">
                  <ProductCard product={product as never} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="bg-slate-50 py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-violet-500" />
                <h2 className="text-xl font-bold text-slate-900">New Arrivals</h2>
              </div>
              <Link href="/shop?sort=newest" className="text-xs font-semibold text-violet-600 hover:text-violet-700 flex items-center gap-1">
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

      {/* Posters & Wall Art */}
      {posters.length > 0 && (
        <section className="bg-white py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Image className="h-5 w-5 text-rose-500" />
                <h2 className="text-xl font-bold text-slate-900">Posters & Wall Art</h2>
              </div>
              <Link href="/shop?category=posters-art" className="text-xs font-semibold text-violet-600 hover:text-violet-700 flex items-center gap-1">
                See all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
              {posters.map((product) => (
                <div key={product.id} className="shrink-0 w-[220px] sm:w-[260px]">
                  <ProductCard product={product as never} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Trending Now */}
      {trending.length > 0 && (
        <section className="bg-slate-50 py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-emerald-500" />
                <h2 className="text-xl font-bold text-slate-900">Trending Now</h2>
              </div>
              <Link href="/trending" className="text-xs font-semibold text-violet-600 hover:text-violet-700 flex items-center gap-1">
                See all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
              {trending.map((product) => (
                <div key={product.id} className="shrink-0 w-[220px] sm:w-[260px]">
                  <ProductCard product={product as never} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Browse by Category */}
      {categories.length > 0 && (
        <section className="bg-white py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">Browse by Category</h2>
              <Link href="/shop" className="text-xs font-semibold text-violet-600 hover:text-violet-700 flex items-center gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {categories.map((cat) => {
                const Icon = categoryIcons[cat.slug] || Package;
                const bgGradient = categoryCardBg[cat.slug] || "from-gray-700 to-gray-500";
                return (
                  <Link key={cat.id} href={`/shop?category=${cat.slug}`} className="group">
                    <div className={`relative overflow-hidden rounded-xl bg-gradient-to-br ${bgGradient} p-6 text-white hover:shadow-xl transition-all hover:scale-[1.02]`}>
                      <Icon className="h-10 w-10 mb-3 opacity-80 group-hover:scale-110 transition-transform" />
                      <h3 className="font-bold text-base">{cat.name}</h3>
                      <p className="text-[11px] text-white/60 mt-0.5">{cat._count.products} designs</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Sell Your Art CTA */}
      <section className="bg-slate-50 py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-gradient-to-r from-violet-900 to-pink-900 p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-64 h-64 bg-pink-400 rounded-full blur-[100px]" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-violet-400 rounded-full blur-[80px]" />
            </div>
            <div className="relative">
              <h2 className="text-2xl font-bold text-white">Turn your art into products</h2>
              <p className="text-purple-200 text-sm mt-2 max-w-md">
                Upload your designs and sell them on t-shirts, mugs, phone cases, posters, 3D prints & 50+ products.
                You earn money, we handle printing & shipping. Keep up to 80% of every sale.
              </p>
            </div>
            <Link
              href="/sell/apply"
              className="relative shrink-0 inline-flex items-center gap-1.5 bg-white hover:bg-gray-100 text-violet-900 text-sm font-bold px-7 py-3 rounded-full transition-colors shadow-lg"
            >
              Start Selling <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-xl font-bold text-slate-900 text-center mb-8">How It Works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="text-center p-6">
              <div className="h-14 w-14 rounded-2xl bg-violet-100 flex items-center justify-center mx-auto mb-4">
                <Paintbrush className="h-7 w-7 text-violet-600" />
              </div>
              <h3 className="font-bold text-slate-900 mb-1">1. Find a Design</h3>
              <p className="text-sm text-slate-500">Browse thousands of unique designs from independent artists worldwide.</p>
            </div>
            <div className="text-center p-6">
              <div className="h-14 w-14 rounded-2xl bg-pink-100 flex items-center justify-center mx-auto mb-4">
                <Package className="h-7 w-7 text-pink-600" />
              </div>
              <h3 className="font-bold text-slate-900 mb-1">2. Pick Your Product</h3>
              <p className="text-sm text-slate-500">Choose from t-shirts, mugs, phone cases, posters, stickers, 3D prints & more.</p>
            </div>
            <div className="text-center p-6">
              <div className="h-14 w-14 rounded-2xl bg-amber-100 flex items-center justify-center mx-auto mb-4">
                <Truck className="h-7 w-7 text-amber-600" />
              </div>
              <h3 className="font-bold text-slate-900 mb-1">3. We Print & Ship</h3>
              <p className="text-sm text-slate-500">Made to order, printed with care, and shipped directly to your door worldwide.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
