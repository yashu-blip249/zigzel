import { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import { ProductCard } from "@/components/product-card";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export async function generateMetadata({
  searchParams,
}: SearchPageProps): Promise<Metadata> {
  const { q } = await searchParams;
  return {
    title: q ? `Search results for "${q}"` : "Search Products",
    description: q
      ? `Browse search results for "${q}" on Zivowan.`
      : "Search for digital products on Zivowan.",
  };
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;
  const query = q?.trim() || "";

  // Fetch categories for the sidebar
  const categories = await db.category.findMany({
    orderBy: { sortOrder: "asc" },
  });

  // If no query, show prompt
  if (!query) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 py-16">
          <div className="mx-auto max-w-7xl px-4 text-center">
            <Search className="mx-auto h-12 w-12 text-slate-400 mb-4" />
            <h1 className="text-3xl font-bold text-white">
              Enter a search term
            </h1>
            <p className="mt-3 text-slate-300">
              Type a keyword to find digital products.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-block rounded-lg bg-amber-500 px-6 py-2.5 text-sm font-semibold text-white hover:bg-amber-600 transition-colors"
            >
              Browse all products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Fetch matching products
  const products = await db.product.findMany({
    where: {
      title: { contains: query, mode: "insensitive" },
      status: "PUBLISHED",
    },
    include: {
      category: true,
      seller: { select: { storeName: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 py-14">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <h1 className="text-3xl font-bold text-white">
            Search results for &ldquo;{query}&rdquo;
          </h1>
          <p className="mt-2 text-slate-300">
            {products.length}{" "}
            {products.length === 1 ? "product" : "products"} found
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="flex gap-8">
          {/* Sidebar */}
          <aside className="hidden lg:block w-56 flex-shrink-0">
            <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">
              Categories
            </h2>
            <ul className="space-y-1">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/shop?category=${cat.slug}`}
                    className="block rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>

          {/* Results */}
          <div className="flex-1">
            {products.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
                <Search className="mx-auto h-10 w-10 text-slate-300 mb-4" />
                <h2 className="text-xl font-semibold text-slate-900">
                  No products found
                </h2>
                <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto">
                  We couldn&apos;t find anything matching &ldquo;{query}
                  &rdquo;. Try a different search term or browse our categories.
                </p>
                <div className="mt-6 flex items-center justify-center gap-3">
                  <Link
                    href="/shop"
                    className="rounded-lg bg-amber-500 px-5 py-2 text-sm font-semibold text-white hover:bg-amber-600 transition-colors"
                  >
                    Browse categories
                  </Link>
                  <Link
                    href="/search"
                    className="rounded-lg border border-slate-300 px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    Try different terms
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {products.map((product) => (
                  <ProductCard key={product.id} product={{
                    ...product,
                    seller: product.seller ? { name: product.seller.storeName } : null,
                  }} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
