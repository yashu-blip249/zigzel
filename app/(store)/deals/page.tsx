import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import { ProductCard } from "@/components/product-card";
import { Badge } from "@/components/ui/badge";
import { Clock, Zap, Flame } from "lucide-react";
import { CountdownTimer } from "./countdown-timer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Today's Deals | Zivowan",
  description: "Discover amazing deals on premium health and wellness digital products.",
};

export default async function DealsPage() {
  let saleProducts: Array<{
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
    category: { name: string };
  }> = [];

  let flashSales: Array<{
    id: string;
    salePrice: number;
    startsAt: Date;
    endsAt: Date;
    product: {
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
      category: { name: string };
    };
  }> = [];

  let maxDiscount = 0;

  try {
    const now = new Date();

    [saleProducts, flashSales] = await Promise.all([
      db.product.findMany({
        where: {
          status: "PUBLISHED",
          compareAtPrice: { not: null },
        },
        include: { category: { select: { name: true } } },
        orderBy: { compareAtPrice: "desc" },
        take: 50,
      }),
      db.flashSale.findMany({
        where: {
          isActive: true,
          startsAt: { lte: now },
          endsAt: { gt: now },
        },
        include: {
          product: {
            include: { category: { select: { name: true } } },
          },
        },
        orderBy: { endsAt: "asc" },
      }),
    ]);

    // Sort sale products by biggest discount percentage
    saleProducts.sort((a, b) => {
      const discountA = a.compareAtPrice
        ? (1 - a.price / a.compareAtPrice) * 100
        : 0;
      const discountB = b.compareAtPrice
        ? (1 - b.price / b.compareAtPrice) * 100
        : 0;
      return discountB - discountA;
    });

    // Calculate max discount for urgency banner
    for (const p of saleProducts) {
      if (p.compareAtPrice) {
        const d = Math.round((1 - p.price / p.compareAtPrice) * 100);
        if (d > maxDiscount) maxDiscount = d;
      }
    }
    for (const s of flashSales) {
      const d = Math.round((1 - s.salePrice / s.product.price) * 100);
      if (d > maxDiscount) maxDiscount = d;
    }
  } catch {
    // DB unavailable -- render empty
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-amber-500/20 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-red-500/10 via-transparent to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="text-center animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/10 px-4 py-1.5 mb-6 border border-amber-500/20">
              <Flame className="h-4 w-4 text-amber-400" />
              <span className="text-sm font-semibold text-amber-400">Limited Time Offers</span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Today&apos;s <span className="gradient-text">Deals</span>
            </h1>
            <p className="mt-4 text-lg text-slate-300 max-w-2xl mx-auto">
              Score incredible savings on premium wellness products. These deals won&apos;t last forever.
            </p>
          </div>
        </div>
      </section>

      {/* Urgency Banner */}
      {maxDiscount > 0 && (
        <div className="bg-gradient-to-r from-red-600 via-red-500 to-orange-500">
          <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center justify-center gap-3 text-white">
              <Zap className="h-4 w-4 animate-pulse" />
              <p className="text-sm font-bold tracking-wide">
                Limited time offers — save up to {maxDiscount}% on premium wellness products
              </p>
              <Zap className="h-4 w-4 animate-pulse" />
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        {/* Flash Sales */}
        {flashSales.length > 0 && (
          <section className="mb-16 animate-fade-in-up">
            <div className="flex items-center gap-3 mb-8">
              <div className="flex items-center gap-2 rounded-full bg-red-50 px-4 py-2 border border-red-100">
                <Zap className="h-5 w-5 text-red-500" />
                <h2 className="text-xl font-bold text-slate-900">Flash Sales</h2>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-slate-500">
                <Clock className="h-4 w-4" />
                <span>Ending soon</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {flashSales.map((sale) => {
                const originalPrice = sale.product.price;
                const discount = Math.round(
                  (1 - sale.salePrice / originalPrice) * 100
                );

                return (
                  <div
                    key={sale.id}
                    className="premium-card rounded-2xl bg-white overflow-hidden border-2 border-red-200/50 hover:border-red-300"
                  >
                    <div className="bg-gradient-to-r from-red-600 to-orange-500 px-5 py-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-white" />
                        <span className="text-sm font-bold text-white tracking-wide">
                          FLASH SALE
                        </span>
                      </div>
                      <div className="flex items-center gap-2 bg-white/20 rounded-full px-3 py-1">
                        <Clock className="h-3.5 w-3.5 text-white" />
                        <CountdownTimer endsAt={sale.endsAt.toISOString()} />
                      </div>
                    </div>
                    <div className="p-5">
                      <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider mb-1.5">
                        {sale.product.category.name}
                      </p>
                      <h3 className="font-semibold text-slate-900 line-clamp-2 leading-snug">
                        {sale.product.title}
                      </h3>
                      <p className="text-sm text-slate-400 mt-1.5 line-clamp-2">
                        {sale.product.shortDescription}
                      </p>
                      <div className="mt-4 flex items-center gap-3">
                        <span className="text-2xl font-bold text-red-600">
                          {formatPrice(sale.salePrice)}
                        </span>
                        <span className="text-sm text-slate-400 line-through">
                          {formatPrice(originalPrice)}
                        </span>
                        <Badge variant="destructive" className="text-xs font-bold px-2.5">
                          -{discount}%
                        </Badge>
                      </div>
                      <a
                        href={`/shop/${sale.product.slug}`}
                        className="mt-4 block w-full rounded-xl bg-gradient-to-r from-red-600 to-orange-500 py-3 text-center text-sm font-bold text-white shadow-sm hover:from-red-700 hover:to-orange-600 transition-all hover:shadow-md active:scale-[0.98]"
                      >
                        Grab This Deal
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Regular Sale Products */}
        <section className="animate-fade-in-up">
          <div className="flex items-center gap-3 mb-8">
            <h2 className="text-2xl font-bold text-slate-900">
              Products on Sale
            </h2>
            <Badge variant="accent" className="text-xs font-bold">{saleProducts.length} deals</Badge>
          </div>

          {saleProducts.length === 0 ? (
            <div className="text-center py-20">
              <div className="mx-auto h-16 w-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                <Zap className="h-8 w-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                No deals right now
              </h3>
              <p className="text-slate-500">
                Check back soon for amazing offers on wellness products.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-stagger">
              {saleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
