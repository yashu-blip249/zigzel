import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { formatPrice, absoluteUrl } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ProductImage } from "@/components/product-image";
import { FollowButton } from "./follow-button";

interface StorePageProps {
  params: Promise<{ storeSlug: string }>;
}

async function getSeller(storeSlug: string) {
  try {
    return await db.seller.findUnique({
      where: { storeSlug, status: "APPROVED" },
      include: {
        user: true,
        products: {
          where: { status: "PUBLISHED" },
          include: { category: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });
  } catch {
    // DB not available (build time)
    return null;
  }
}

export async function generateMetadata({ params }: StorePageProps): Promise<Metadata> {
  const { storeSlug } = await params;
  const seller = await getSeller(storeSlug);
  if (!seller) return { title: "Store Not Found" };

  return {
    title: `${seller.storeName} | Zivowan`,
    description: seller.bio || `Browse products by ${seller.storeName} on Zivowan.`,
    openGraph: {
      title: seller.storeName,
      description: seller.bio || `Products by ${seller.storeName}`,
      url: absoluteUrl(`/store/${seller.storeSlug}`),
    },
  };
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`h-3.5 w-3.5 ${star <= Math.round(rating) ? "text-amber-400 fill-amber-400" : "text-slate-200 fill-slate-200"}`}
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default async function StorePage({ params }: StorePageProps) {
  const { storeSlug } = await params;
  const seller = await getSeller(storeSlug);
  if (!seller) notFound();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Seller Banner / Header */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-amber-500/15 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-slate-600/20 via-transparent to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col items-center text-center animate-fade-in">
            <Avatar className="h-24 w-24 border-4 border-white/10 shadow-2xl">
              <AvatarFallback className="text-3xl bg-gradient-to-br from-amber-500 to-amber-600 text-white font-bold">
                {seller.storeName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <h1 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl">{seller.storeName}</h1>
            {seller.bio && (
              <p className="mx-auto mt-3 max-w-2xl text-slate-300 leading-relaxed">{seller.bio}</p>
            )}
            <div className="mt-5 flex items-center gap-4">
              {seller.websiteUrl && (
                <a
                  href={seller.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/20 transition-colors"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m9.86-2.06a4.5 4.5 0 00-1.242-7.244l-4.5-4.5a4.5 4.5 0 00-6.364 6.364L4.757 8.11" />
                  </svg>
                  {seller.websiteUrl.replace(/^https?:\/\//, "")}
                </a>
              )}
              <FollowButton sellerId={seller.id} />
            </div>
            <div className="mt-4 flex items-center gap-6 text-sm text-slate-400">
              <span className="flex items-center gap-1.5">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0l-3-3m3 3l3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
                </svg>
                {seller.products.length} product{seller.products.length !== 1 ? "s" : ""}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between animate-fade-in">
          <h2 className="text-xl font-bold text-slate-900">Products</h2>
          <Badge variant="secondary" className="text-xs">{seller.products.length} items</Badge>
        </div>

        {seller.products.length === 0 ? (
          <div className="py-16 text-center animate-fade-in">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
              <svg className="h-8 w-8 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
              </svg>
            </div>
            <p className="text-slate-500">This seller has no published products yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 animate-stagger">
            {seller.products.map((product) => (
              <Link key={product.id} href={`/shop/${product.slug}`} className="group">
                <div className="premium-card rounded-2xl bg-white overflow-hidden h-full">
                  <ProductImage
                    category={product.category.name}
                    title={product.title}
                    className="aspect-[4/3]"
                  />
                  <CardContent className="p-5">
                    <Badge variant="secondary" className="mb-2 text-[10px] uppercase tracking-wider">
                      {product.category.name}
                    </Badge>
                    <h3 className="font-semibold text-slate-900 group-hover:text-amber-600 transition-colors line-clamp-1">
                      {product.title}
                    </h3>
                    <div className="mt-1.5">
                      <StarRating rating={product.averageRating} />
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-lg font-bold text-slate-900">{formatPrice(product.price)}</span>
                      {product.compareAtPrice && (
                        <span className="text-sm text-slate-400 line-through">
                          {formatPrice(product.compareAtPrice)}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
