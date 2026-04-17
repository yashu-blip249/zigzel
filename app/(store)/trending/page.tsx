import { db } from "@/lib/db";
import { ProductCard } from "@/components/product-card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, BarChart3 } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Trending Now | Zivowan",
  description: "Discover the most popular health and wellness products trending right now.",
};

export default async function TrendingPage() {
  let products: Array<{
    id: string;
    slug: string;
    title: string;
    shortDescription: string;
    price: number;
    compareAtPrice: number | null;
    previewImageKey: string;
    averageRating: number;
    reviewCount: number;
    isFeatured: boolean;
    membersOnly: boolean;
    downloadCount: number;
    category: { name: string };
  }> = [];

  try {
    products = await db.product.findMany({
      where: {
        status: "PUBLISHED",
        downloadCount: { gt: 0 },
      },
      include: { category: { select: { name: true } } },
      orderBy: { downloadCount: "desc" },
      take: 24,
    });
  } catch {
    // DB unavailable
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-emerald-500/15 via-transparent to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="text-center animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-4 py-1.5 mb-6">
              <TrendingUp className="h-4 w-4 text-emerald-400" />
              <span className="text-sm font-semibold text-emerald-400">Most Popular</span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Trending <span className="gradient-text">Now</span>
            </h1>
            <p className="mt-4 text-lg text-slate-300 max-w-2xl mx-auto">
              See what the community is loving. The most downloaded wellness products this month.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center gap-3 mb-8">
          <h2 className="text-2xl font-bold text-slate-900">Top Downloads</h2>
          <Badge variant="accent">{products.length} products</Badge>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-20">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
              <BarChart3 className="h-8 w-8 text-slate-300" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              No trending products yet
            </h3>
            <p className="text-slate-500">
              Check back soon as our community discovers new favorites.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product, index) => (
              <div key={product.id} className="relative animate-fade-in-up" style={{ animationDelay: `${index * 50}ms` }}>
                {index < 3 && (
                  <div className="absolute -top-2 -left-2 z-10 h-8 w-8 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg">
                    <span className="text-xs font-bold text-white">#{index + 1}</span>
                  </div>
                )}
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
