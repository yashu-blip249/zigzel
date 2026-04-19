import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { formatPrice, formatDate, absoluteUrl, formatNumber } from "@/lib/utils";
import { generateProductSchema, generateBreadcrumbSchema } from "@/lib/seo";
import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Star, Download, FileText, Shield, Clock, Heart, Share2, ChevronRight, CheckCircle } from "lucide-react";
import { AddToCartButton } from "./add-to-cart-button";
import { WishlistButton } from "./wishlist-button";
import { ReviewForm } from "./review-form";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

async function getProduct(slug: string) {
  try {
    return await db.product.findUnique({
      where: { slug, status: "PUBLISHED" },
      include: {
        category: true,
        seller: { include: { user: true, _count: { select: { products: true, followers: true } } } },
        reviews: {
          include: { user: true },
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });
  } catch {
    return null;
  }
}

async function getRelatedProducts(categoryId: string, excludeId: string) {
  try {
    return await db.product.findMany({
      where: { categoryId, status: "PUBLISHED", id: { not: excludeId } },
      include: { category: true },
      take: 4,
      orderBy: { downloadCount: "desc" },
    });
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product Not Found" };
  return {
    title: product.metaTitle || product.title,
    description: product.metaDescription || product.shortDescription,
    openGraph: {
      title: product.title,
      description: product.shortDescription,
      url: absoluteUrl(`/shop/${product.slug}`),
      type: "website",
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const [relatedProducts, session] = await Promise.all([
    getRelatedProducts(product.categoryId, product.id),
    auth(),
  ]);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://zivowan.com";

  let isMemberLocked = false;
  if (product.membersOnly && session?.user?.id) {
    try {
      const m = await db.membership.findFirst({ where: { userId: session.user.id, status: "active" } });
      isMemberLocked = !m;
    } catch { isMemberLocked = true; }
  } else if (product.membersOnly) {
    isMemberLocked = true;
  }

  const productSchema = generateProductSchema({
    title: product.title, description: product.shortDescription, price: product.price,
    slug: product.slug, previewImageKey: product.previewImageKey,
    averageRating: product.averageRating, reviewCount: product.reviewCount, status: product.status,
  });
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Home", url: siteUrl },
    { name: product.category.name, url: `${siteUrl}/shop?category=${product.category.slug}` },
    { name: product.title, url: `${siteUrl}/shop/${product.slug}` },
  ]);

  const discountPct = product.compareAtPrice
    ? Math.round((1 - product.price / product.compareAtPrice) * 100)
    : 0;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-6 sm:mb-8 flex items-center gap-1.5 text-xs sm:text-sm text-slate-400 overflow-x-auto scrollbar-hide">
          <Link href="/" className="hover:text-slate-900 transition-colors shrink-0">Home</Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          <Link href={`/shop?category=${product.category.slug}`} className="hover:text-slate-900 transition-colors shrink-0">{product.category.name}</Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          <span className="text-slate-700 truncate max-w-[150px] sm:max-w-[200px]">{product.title}</span>
        </nav>

        {/* Main grid */}
        <div className="grid grid-cols-1 gap-8 lg:gap-12 lg:grid-cols-2">
          {/* Left — Image */}
          <div className="space-y-4">
            <div className="relative aspect-square overflow-hidden rounded-3xl bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center group">
              <div className="absolute inset-0 bg-gradient-to-br from-amber-50/30 to-transparent" />
              <div className="relative flex flex-col items-center gap-3">
                <div className="h-20 w-20 rounded-3xl bg-slate-900/5 flex items-center justify-center">
                  <span className="text-3xl font-bold text-slate-200">ZW</span>
                </div>
                <span className="text-sm font-medium text-slate-300">{product.fileType.toUpperCase()}</span>
              </div>
              {discountPct > 0 && (
                <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-red-500 text-white text-sm font-bold shadow-lg">
                  {discountPct}% OFF
                </div>
              )}
              {product.membersOnly && (
                <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-purple-600 text-white text-sm font-bold shadow-lg">
                  Members Only
                </div>
              )}
            </div>
          </div>

          {/* Right — Info */}
          <div>
            <Badge variant="accent" className="mb-4">{product.category.name}</Badge>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight leading-tight">{product.title}</h1>

            {/* Rating & downloads */}
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
              {product.averageRating > 0 && (
                <div className="flex items-center gap-1.5">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className={`h-4 w-4 ${s <= Math.round(product.averageRating) ? "text-amber-400 fill-amber-400" : "text-slate-200 fill-slate-200"}`} />
                    ))}
                  </div>
                  <span className="font-semibold text-slate-700">{product.averageRating.toFixed(1)}</span>
                  <span className="text-slate-400">({product.reviewCount} reviews)</span>
                </div>
              )}
              <div className="flex items-center gap-1.5 text-slate-400">
                <Download className="h-4 w-4" />
                <span>{formatNumber(product.downloadCount)} downloads</span>
              </div>
            </div>

            {/* Price */}
            <div className="mt-6 flex items-baseline gap-3">
              <span className="text-4xl font-bold text-slate-900">{formatPrice(product.price)}</span>
              {product.compareAtPrice && (
                <>
                  <span className="text-xl text-slate-400 line-through">{formatPrice(product.compareAtPrice)}</span>
                  <Badge variant="destructive" className="text-xs">Save {formatPrice(product.compareAtPrice - product.price)}</Badge>
                </>
              )}
            </div>

            <p className="mt-6 text-slate-600 leading-relaxed text-[15px]">{product.shortDescription}</p>

            {/* Seller */}
            {product.seller && (
              <Link href={`/store/${product.seller.storeSlug}`} className="mt-6 flex items-center gap-3 p-4 rounded-2xl border border-slate-100 hover:border-amber-200 transition-colors group">
                <div className="h-10 w-10 rounded-full bg-gradient-to-br from-slate-200 to-slate-100 flex items-center justify-center text-sm font-bold text-slate-500">
                  {product.seller.storeName[0]}
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-slate-900 text-sm group-hover:text-amber-700 transition-colors">{product.seller.storeName}</p>
                  <p className="text-xs text-slate-400">{product.seller._count.products} products · {product.seller._count.followers} followers</p>
                </div>
                <ChevronRight className="h-4 w-4 text-slate-300" />
              </Link>
            )}

            <Separator className="my-6" />

            {/* CTA */}
            {isMemberLocked ? (
              <div className="rounded-2xl border-2 border-amber-200 bg-amber-50 p-6">
                <div className="flex items-center gap-3">
                  <Shield className="h-6 w-6 text-amber-600" />
                  <div>
                    <h3 className="font-bold text-amber-900">Members Only Product</h3>
                    <p className="text-sm text-amber-700 mt-0.5">Unlock with a Zivowan membership.</p>
                  </div>
                </div>
                <Button asChild className="mt-4 w-full" size="lg" variant="accent">
                  <Link href="/membership">View Membership Plans</Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <AddToCartButton
                  item={{ id: product.id, type: "product", title: product.title, price: product.price, slug: product.slug, imageKey: product.previewImageKey }}
                />
                <WishlistButton productId={product.id} />
              </div>
            )}

            {/* Trust signals */}
            <div className="mt-8 grid grid-cols-2 gap-3">
              {[
                { icon: Download, text: "Instant download" },
                { icon: FileText, text: `${product.fileType.toUpperCase()} format` },
                { icon: Shield, text: "Secure checkout" },
                { icon: Clock, text: "Lifetime access" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 text-sm text-slate-500">
                  <Icon className="h-4 w-4 text-emerald-600" />
                  {text}
                </div>
              ))}
            </div>

            {/* Tags */}
            {product.tags.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-1.5">
                {product.tags.map((tag) => (
                  <Link key={tag} href={`/shop?tags=${tag}`}>
                    <Badge variant="outline" className="text-xs cursor-pointer hover:bg-slate-50">{tag}</Badge>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Reviews */}
        <section className="mt-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
            <h2 className="text-2xl font-bold text-slate-900">Customer Reviews</h2>
            {product.averageRating > 0 && (
              <div className="flex items-center gap-2">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className={`h-5 w-5 ${s <= Math.round(product.averageRating) ? "text-amber-400 fill-amber-400" : "text-slate-200 fill-slate-200"}`} />
                  ))}
                </div>
                <span className="text-lg font-bold text-slate-900">{product.averageRating.toFixed(1)}</span>
                <span className="text-slate-400 hidden sm:inline">based on {product.reviewCount} reviews</span>
                <span className="text-slate-400 sm:hidden">({product.reviewCount})</span>
              </div>
            )}
          </div>

          <div className="mb-8">
            <ReviewForm productId={product.id} isLoggedIn={!!session?.user} />
          </div>

          {product.reviews.length === 0 ? (
            <div className="text-center py-12 rounded-2xl border border-dashed border-slate-200">
              <Star className="h-8 w-8 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-500">No reviews yet. Be the first to review this product.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {product.reviews.map((review) => (
                <div key={review.id} className="premium-card rounded-2xl bg-white p-6">
                  <div className="flex items-start gap-4">
                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-slate-200 to-slate-100 flex items-center justify-center text-sm font-bold text-slate-500 shrink-0">
                      {(review.user.name || review.user.email)[0].toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-slate-900 text-sm">{review.user.name || "Anonymous"}</p>
                          <p className="text-xs text-slate-400">{formatDate(review.createdAt)}</p>
                        </div>
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star key={s} className={`h-3.5 w-3.5 ${s <= review.rating ? "text-amber-400 fill-amber-400" : "text-slate-200 fill-slate-200"}`} />
                          ))}
                        </div>
                      </div>
                      {review.title && <p className="mt-2 font-semibold text-slate-900">{review.title}</p>}
                      {review.body && <p className="mt-1 text-sm text-slate-600 leading-relaxed">{review.body}</p>}
                      {review.isVerified && (
                        <div className="mt-2 flex items-center gap-1 text-xs text-emerald-600">
                          <CheckCircle className="h-3.5 w-3.5" />
                          Verified Purchase
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Related */}
        {relatedProducts.length > 0 && (
          <section className="mt-20">
            <h2 className="text-2xl font-bold text-slate-900 mb-8">You Might Also Like</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((rp) => (
                <Link key={rp.id} href={`/shop/${rp.slug}`} className="group">
                  <div className="premium-card rounded-2xl bg-white overflow-hidden">
                    <div className="aspect-[4/3] bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
                      <div className="h-10 w-10 rounded-xl bg-slate-900/5 flex items-center justify-center">
                        <span className="text-sm font-bold text-slate-300 group-hover:text-amber-400 transition-colors">ZW</span>
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider mb-1">{rp.category.name}</p>
                      <h3 className="font-semibold text-slate-900 text-sm line-clamp-2 group-hover:text-slate-700 transition-colors">{rp.title}</h3>
                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="font-bold text-slate-900">{formatPrice(rp.price)}</span>
                        {rp.compareAtPrice && <span className="text-xs text-slate-400 line-through">{formatPrice(rp.compareAtPrice)}</span>}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
