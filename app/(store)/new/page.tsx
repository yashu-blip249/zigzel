import { db } from "@/lib/db";
import { ProductCard } from "@/components/product-card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, PackagePlus } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "New Arrivals | Zivowan",
  description: "Discover the latest health and wellness digital products just added to our marketplace.",
};

export default async function NewArrivalsPage() {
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
    createdAt: Date;
    category: { name: string };
  }> = [];

  try {
    products = await db.product.findMany({
      where: { status: "PUBLISHED" },
      include: { category: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 24,
    });
  } catch {
    // DB unavailable
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-500/15 via-transparent to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="text-center animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full bg-purple-500/10 px-4 py-1.5 mb-6">
              <Sparkles className="h-4 w-4 text-purple-400" />
              <span className="text-sm font-semibold text-purple-400">Just Added</span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              New <span className="gradient-text">Arrivals</span>
            </h1>
            <p className="mt-4 text-lg text-slate-300 max-w-2xl mx-auto">
              Be the first to explore our latest wellness products, fresh from our community of creators.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center gap-3 mb-8">
          <h2 className="text-2xl font-bold text-slate-900">Latest Products</h2>
          <Badge variant="accent">{products.length} new</Badge>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-20">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
              <PackagePlus className="h-8 w-8 text-slate-300" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              No products yet
            </h3>
            <p className="text-slate-500">
              New products are being added all the time. Check back soon!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product, index) => (
              <div key={product.id} className="animate-fade-in-up" style={{ animationDelay: `${index * 50}ms` }}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
