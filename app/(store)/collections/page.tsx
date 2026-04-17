import Link from "next/link";
import { db } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Layers, ArrowRight, FolderOpen } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Collections | Zivowan",
  description: "Browse curated collections of premium health and wellness digital products.",
};

export default async function CollectionsPage() {
  let collections: Array<{
    id: string;
    slug: string;
    title: string;
    description: string | null;
    coverImage: string | null;
    _count: { items: number };
  }> = [];

  try {
    collections = await db.collection.findMany({
      where: { isPublished: true },
      include: { _count: { select: { items: true } } },
      orderBy: { sortOrder: "asc" },
    });
  } catch {
    // DB unavailable
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="text-center animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/10 px-4 py-1.5 mb-6">
              <Layers className="h-4 w-4 text-amber-400" />
              <span className="text-sm font-semibold text-amber-400">Curated for You</span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Our <span className="gradient-text">Collections</span>
            </h1>
            <p className="mt-4 text-lg text-slate-300 max-w-2xl mx-auto">
              Hand-picked collections of wellness products curated by our experts to help you on your journey.
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        {collections.length === 0 ? (
          <div className="text-center py-20">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
              <FolderOpen className="h-8 w-8 text-slate-300" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              No collections yet
            </h3>
            <p className="text-slate-500">
              We&apos;re putting together amazing collections. Check back soon!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {collections.map((collection, index) => (
              <Link
                key={collection.id}
                href={`/collections/${collection.slug}`}
                className="group animate-fade-in-up"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className="premium-card rounded-2xl bg-white overflow-hidden h-full">
                  {/* Cover Image Area */}
                  <div className="relative aspect-[16/9] bg-gradient-to-br from-slate-100 to-slate-50 flex items-center justify-center overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-50/60 to-purple-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    {collection.coverImage ? (
                      <img
                        src={collection.coverImage}
                        alt={collection.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <Layers className="h-10 w-10 text-slate-200 group-hover:text-amber-300 transition-colors duration-300" />
                        <span className="text-xs font-medium text-slate-300">Collection</span>
                      </div>
                    )}
                    <div className="absolute top-3 right-3">
                      <Badge variant="accent" className="shadow-sm">
                        {collection._count.items} {collection._count.items === 1 ? "item" : "items"}
                      </Badge>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-slate-700 transition-colors line-clamp-1">
                      {collection.title}
                    </h3>
                    {collection.description && (
                      <p className="mt-2 text-sm text-slate-500 line-clamp-2">
                        {collection.description}
                      </p>
                    )}
                    <div className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-amber-600 group-hover:text-amber-700 transition-colors">
                      <span>Browse collection</span>
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
