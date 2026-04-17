import Link from "next/link";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import { generateCollectionSchema } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductCard } from "@/components/product-card";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shop | Zivowan",
  description: "Browse our collection of premium health and wellness digital products.",
};

const ITEMS_PER_PAGE = 12;

type SortOption = "popular" | "newest" | "price-asc" | "price-desc" | "featured" | "top-rated";

interface ShopPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    rating?: string;
    tags?: string;
    sort?: SortOption;
    page?: string;
  }>;
}

function buildSearchUrl(
  currentParams: Record<string, string | undefined>,
  overrides: Record<string, string | undefined>
): string {
  const params = new URLSearchParams();
  const merged = { ...currentParams, ...overrides };
  for (const [key, value] of Object.entries(merged)) {
    if (value && value !== "") {
      params.set(key, value);
    }
  }
  const qs = params.toString();
  return `/shop${qs ? `?${qs}` : ""}`;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const q = params.q || "";
  const categorySlug = params.category || "";
  const minPrice = params.minPrice ? parseInt(params.minPrice, 10) * 100 : undefined;
  const maxPrice = params.maxPrice ? parseInt(params.maxPrice, 10) * 100 : undefined;
  const ratingFilter = params.rating ? parseInt(params.rating, 10) : undefined;
  const tagsFilter = params.tags ? params.tags.split(",") : undefined;
  const sort: SortOption = (params.sort as SortOption) || "newest";
  const page = Math.max(1, parseInt(params.page || "1", 10));

  const where: Record<string, unknown> = {
    status: "PUBLISHED" as const,
  };

  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { shortDescription: { contains: q, mode: "insensitive" } },
    ];
  }

  if (categorySlug) {
    where.category = { slug: categorySlug };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {
      ...(minPrice !== undefined ? { gte: minPrice } : {}),
      ...(maxPrice !== undefined ? { lte: maxPrice } : {}),
    };
  }

  if (ratingFilter) {
    where.averageRating = { gte: ratingFilter };
  }

  if (tagsFilter) {
    where.tags = { hasSome: tagsFilter };
  }

  const orderBy = (() => {
    switch (sort) {
      case "popular":
        return { downloadCount: "desc" };
      case "newest":
        return { createdAt: "desc" };
      case "price-asc":
        return { price: "asc" };
      case "price-desc":
        return { price: "desc" };
      case "featured":
        return { isFeatured: "desc" };
      case "top-rated":
        return { averageRating: "desc" };
      default:
        return { createdAt: "desc" };
    }
  })();

  let products: Array<Awaited<ReturnType<typeof db.product.findMany>>[number] & { category: { name: string; slug: string } }> = [];
  let totalCount = 0;
  let categories: Array<{ id: string; name: string; slug: string; sortOrder: number; _count: { products: number } }> = [];
  try {
    [products, totalCount, categories] = await Promise.all([
      db.product.findMany({
        where: where as never,
        include: { category: true },
        orderBy: orderBy as never,
        skip: (page - 1) * ITEMS_PER_PAGE,
        take: ITEMS_PER_PAGE,
      }),
      db.product.count({ where: where as never }),
      db.category.findMany({
        orderBy: { sortOrder: "asc" },
        include: { _count: { select: { products: { where: { status: "PUBLISHED" } } } } },
      }),
    ]);
  } catch {
    // DB not available (build time)
  }

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  const currentParams: Record<string, string | undefined> = {
    q: q || undefined,
    category: categorySlug || undefined,
    minPrice: params.minPrice,
    maxPrice: params.maxPrice,
    rating: params.rating,
    tags: params.tags,
    sort: sort !== "newest" ? sort : undefined,
  };

  const collectionSchema = generateCollectionSchema(
    "Shop",
    "Browse our collection of premium health and wellness digital products.",
    `${process.env.NEXT_PUBLIC_SITE_URL || "https://zivowan.com"}/shop`
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-6">
          {q ? (
            <>
              <h1 className="text-xl font-bold text-slate-900">
                Results for &quot;{q}&quot;
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                {totalCount} product{totalCount !== 1 ? "s" : ""} found
              </p>
            </>
          ) : (
            <>
              <h1 className="text-xl font-bold text-slate-900">Shop</h1>
              <p className="text-sm text-slate-500 mt-1">
                Showing {totalCount} product{totalCount !== 1 ? "s" : ""}
              </p>
            </>
          )}
        </div>

        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Sidebar Filters */}
          <aside className="w-full shrink-0 lg:w-56">
            <div className="space-y-4">
              {/* Categories */}
              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">Categories</h3>
                <div className="space-y-0.5">
                  <Link
                    href={buildSearchUrl(currentParams, { category: undefined, page: undefined })}
                    className={`block rounded-md px-2.5 py-1.5 text-sm transition-all ${!categorySlug ? "bg-slate-900 font-semibold text-white" : "text-slate-600 hover:bg-slate-50"}`}
                  >
                    All Categories
                  </Link>
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={buildSearchUrl(currentParams, { category: cat.slug, page: undefined })}
                      className={`flex items-center justify-between rounded-md px-2.5 py-1.5 text-sm transition-all ${categorySlug === cat.slug ? "bg-slate-900 font-semibold text-white" : "text-slate-600 hover:bg-slate-50"}`}
                    >
                      <span>{cat.name}</span>
                      <span className={`text-[11px] ${categorySlug === cat.slug ? "text-slate-400" : "text-slate-300"}`}>
                        {cat._count.products}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">Price Range</h3>
                <form action="/shop" method="GET" className="space-y-2">
                  {categorySlug && <input type="hidden" name="category" value={categorySlug} />}
                  {q && <input type="hidden" name="q" value={q} />}
                  {params.sort && <input type="hidden" name="sort" value={params.sort} />}
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      name="minPrice"
                      placeholder="Min"
                      defaultValue={params.minPrice}
                      min={0}
                      className="rounded-md text-sm h-8"
                    />
                    <span className="text-slate-300 text-sm">-</span>
                    <Input
                      type="number"
                      name="maxPrice"
                      placeholder="Max"
                      defaultValue={params.maxPrice}
                      min={0}
                      className="rounded-md text-sm h-8"
                    />
                  </div>
                  <Button type="submit" size="sm" variant="outline" className="w-full rounded-md text-xs h-8">
                    Apply
                  </Button>
                </form>
              </div>

              {/* Rating Filter */}
              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">Rating</h3>
                <div className="space-y-0.5">
                  {[4, 3, 2, 1].map((r) => (
                    <Link
                      key={r}
                      href={buildSearchUrl(currentParams, {
                        rating: ratingFilter === r ? undefined : String(r),
                        page: undefined,
                      })}
                      className={`flex items-center gap-2 rounded-md px-2.5 py-1.5 text-sm transition-all ${ratingFilter === r ? "bg-amber-50 font-semibold text-amber-700" : "text-slate-600 hover:bg-slate-50"}`}
                    >
                      <span className="flex items-center gap-0.5">
                        {Array.from({ length: r }).map((_, i) => (
                          <svg key={i} className="h-3 w-3 text-amber-400 fill-amber-400" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                        ))}
                      </span>
                      <span className="text-xs">& up</span>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Clear Filters */}
              {(q || categorySlug || params.minPrice || params.maxPrice || ratingFilter) && (
                <Link href="/shop" className="inline-flex items-center gap-1 text-xs font-medium text-red-500 hover:text-red-600 transition-colors px-1">
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Clear all filters
                </Link>
              )}
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Sort Bar */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-2.5">
              <p className="text-xs text-slate-500">
                Showing {Math.min((page - 1) * ITEMS_PER_PAGE + 1, totalCount)}-{Math.min(page * ITEMS_PER_PAGE, totalCount)} of {totalCount} products
              </p>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wide">Sort:</span>
                <div className="flex flex-wrap gap-1">
                  {([
                    ["newest", "Newest"],
                    ["popular", "Most Popular"],
                    ["top-rated", "Top Rated"],
                    ["price-asc", "Price: Low-High"],
                    ["price-desc", "Price: High-Low"],
                    ["featured", "Featured"],
                  ] as const).map(([value, label]) => (
                    <Link
                      key={value}
                      href={buildSearchUrl(currentParams, { sort: value, page: undefined })}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-all ${sort === value ? "bg-slate-900 text-white" : "text-slate-500 hover:text-slate-700 hover:bg-slate-100"}`}
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Product Grid */}
            {products.length === 0 ? (
              <div className="py-16 text-center">
                <div className="mx-auto h-14 w-14 rounded-xl bg-slate-100 flex items-center justify-center mb-3">
                  <svg className="h-7 w-7 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                  </svg>
                </div>
                <h3 className="text-base font-semibold text-slate-900">No products found</h3>
                <p className="mt-1 text-sm text-slate-500">Try adjusting your filters or search terms.</p>
                <Button asChild variant="outline" size="sm" className="mt-4 rounded-md">
                  <Link href="/shop">Clear filters</Link>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product as never} />
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-1">
                {page > 1 && (
                  <Link
                    href={buildSearchUrl(currentParams, { page: String(page - 1) })}
                    className="inline-flex h-9 items-center gap-1 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                    </svg>
                    Prev
                  </Link>
                )}
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
                  .map((p, idx, arr) => {
                    const showEllipsis = idx > 0 && p - arr[idx - 1] > 1;
                    return (
                      <span key={p} className="flex items-center gap-1">
                        {showEllipsis && <span className="px-1 text-slate-300 text-xs">...</span>}
                        <Link
                          href={buildSearchUrl(currentParams, { page: String(p) })}
                          className={`inline-flex h-9 w-9 items-center justify-center rounded-md text-xs font-semibold transition-all ${page === p ? "bg-slate-900 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}
                        >
                          {p}
                        </Link>
                      </span>
                    );
                  })}
                {page < totalPages && (
                  <Link
                    href={buildSearchUrl(currentParams, { page: String(page + 1) })}
                    className="inline-flex h-9 items-center gap-1 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    Next
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                    </svg>
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Search logging */}
      {q && <SearchLogger query={q} resultCount={totalCount} />}
    </>
  );
}

async function SearchLogger({ query, resultCount }: { query: string; resultCount: number }) {
  try {
    await db.searchQuery.create({
      data: { query, resultCount },
    });
  } catch {
    // Silently fail - analytics should never break the page
  }
  return null;
}
