import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { formatPrice, absoluteUrl } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AddToCartButton } from "./add-to-cart-button";

interface BundlePageProps {
  params: Promise<{ slug: string }>;
}

async function getBundle(slug: string) {
  try {
    return await db.bundle.findUnique({
      where: { slug, isPublished: true },
      include: {
        items: {
          include: {
            product: {
              include: { category: true },
            },
          },
        },
      },
    });
  } catch {
    // DB not available (build time)
    return null;
  }
}

export async function generateMetadata({ params }: BundlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const bundle = await getBundle(slug);
  if (!bundle) return { title: "Bundle Not Found" };

  return {
    title: bundle.metaTitle || `${bundle.title} | Zivowan`,
    description: bundle.metaDescription || bundle.shortDescription,
    openGraph: {
      title: bundle.title,
      description: bundle.shortDescription,
      url: absoluteUrl(`/shop/bundles/${bundle.slug}`),
      type: "website",
    },
  };
}

export default async function BundlePage({ params }: BundlePageProps) {
  const { slug } = await params;
  const bundle = await getBundle(slug);
  if (!bundle) notFound();

  const individualTotal = bundle.items.reduce((sum, item) => sum + item.product.price, 0);
  const savings = individualTotal - bundle.price;
  const savingsPercent = individualTotal > 0 ? Math.round((savings / individualTotal) * 100) : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-sm text-gray-500">
        <Link href="/" className="hover:text-emerald-900 transition-colors">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-emerald-900 transition-colors">Shop</Link>
        <span>/</span>
        <span className="text-gray-900">{bundle.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        {/* Image */}
        <div className="aspect-square overflow-hidden rounded-xl bg-gradient-to-br from-emerald-100 to-emerald-50 flex items-center justify-center">
          <div className="text-center">
            <svg className="mx-auto h-20 w-20 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
            </svg>
            <p className="mt-3 text-sm font-medium text-emerald-500">Bundle</p>
          </div>
        </div>

        {/* Info */}
        <div>
          <Badge className="mb-3">Bundle</Badge>
          <h1 className="text-3xl font-bold text-gray-900">{bundle.title}</h1>
          <p className="mt-4 text-gray-600 leading-relaxed">{bundle.shortDescription}</p>

          <Separator className="my-6" />

          {/* Pricing Comparison */}
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-6">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-sm text-gray-600">Bundle Price</p>
                <p className="text-3xl font-bold text-emerald-900">{formatPrice(bundle.price)}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Individual Prices Total</p>
                <p className="text-xl text-gray-400 line-through">{formatPrice(individualTotal)}</p>
              </div>
            </div>
            {savings > 0 && (
              <div className="mt-3 flex items-center gap-2">
                <Badge variant="destructive">Save {savingsPercent}%</Badge>
                <span className="text-sm font-medium text-emerald-800">
                  You save {formatPrice(savings)}
                </span>
              </div>
            )}
          </div>

          <div className="mt-6">
            <AddToCartButton
              item={{
                id: bundle.id,
                type: "bundle",
                title: bundle.title,
                price: bundle.price,
                slug: bundle.slug,
                imageKey: bundle.previewImageKey,
              }}
            />
          </div>

          <div className="mt-4 flex items-center gap-2 text-sm text-gray-500">
            <svg className="h-4 w-4 text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            {bundle.items.length} products included - Instant download
          </div>
        </div>
      </div>

      {/* Included Products */}
      <section className="mt-16">
        <h2 className="text-2xl font-bold text-gray-900">
          Included Products ({bundle.items.length})
        </h2>
        <div className="mt-6 space-y-4">
          {bundle.items.map(({ product }) => (
            <Card key={product.id}>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="h-16 w-16 shrink-0 rounded-lg bg-gradient-to-br from-emerald-100 to-emerald-50 flex items-center justify-center">
                  <svg className="h-7 w-7 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/shop/${product.slug}`} className="font-semibold text-gray-900 hover:text-emerald-900 transition-colors">
                    {product.title}
                  </Link>
                  <p className="text-sm text-gray-500 line-clamp-1">{product.shortDescription}</p>
                  <Badge variant="secondary" className="mt-1 text-xs">{product.category.name}</Badge>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-medium text-gray-400 line-through text-sm">{formatPrice(product.price)}</p>
                  <p className="text-xs text-emerald-700">Included</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
