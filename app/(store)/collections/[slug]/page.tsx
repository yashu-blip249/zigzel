import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ProductCard } from "@/components/product-card";
import { Badge } from "@/components/ui/badge";
import { Layers, ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";

interface CollectionPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const collection = await db.collection.findUnique({
      where: { slug, isPublished: true },
      select: { title: true, description: true },
    });
    if (!collection) return { title: "Collection Not Found | Zivowan" };
    return {
      title: `${collection.title} | Zivowan`,
      description: collection.description ?? `Browse the ${collection.title} collection on Zivowan.`,
    };
  } catch {
    return { title: "Collection | Zivowan" };
  }
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { slug } = await params;

  let collection: {
    id: string;
    title: string;
    description: string | null;
    coverImage: string | null;
    items: Array<{
      id: string;
      sortOrder: number;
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
    }>;
  } | null = null;

  try {
    collection = await db.collection.findUnique({
      where: { slug, isPublished: true },
      include: {
        items: {
          include: {
            product: {
              include: { category: { select: { name: true } } },
            },
          },
          orderBy: { sortOrder: "asc" },
        },
      },
    });
  } catch {
    // DB unavailable
  }

  if (!collection) {
    notFound();
  }

  const products = collection.items.map((item) => item.product);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <Link
            href="/collections"
            className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            All Collections
          </Link>
          <div className="animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/10 px-4 py-1.5 mb-4">
              <Layers className="h-4 w-4 text-amber-400" />
              <span className="text-sm font-semibold text-amber-400">Collection</span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
              {collection.title}
            </h1>
            {collection.description && (
              <p className="mt-4 text-lg text-slate-300 max-w-3xl">
                {collection.description}
              </p>
            )}
            <div className="mt-4">
              <Badge variant="accent" className="text-sm px-3 py-1">
                {products.length} {products.length === 1 ? "product" : "products"}
              </Badge>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        {products.length === 0 ? (
          <div className="text-center py-20">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
              <Layers className="h-8 w-8 text-slate-300" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              No products in this collection yet
            </h3>
            <p className="text-slate-500">
              Products will be added to this collection soon.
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
