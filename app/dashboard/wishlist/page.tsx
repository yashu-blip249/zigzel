import { redirect } from "next/navigation";
import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingBag, Star, Trash2 } from "lucide-react";
import { WishlistRemoveButton } from "./remove-button";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  let session;
  try {
    session = await requireAuth();
  } catch {
    redirect("/login");
  }

  const wishlistItems = await db.wishlist.findMany({
    where: { userId: session.user.id },
    include: {
      product: {
        include: { category: { select: { name: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Wishlist</h1>
          <p className="text-sm text-slate-500 mt-1">
            {wishlistItems.length} {wishlistItems.length === 1 ? "item" : "items"} saved
          </p>
        </div>
        <Link href="/shop">
          <Button variant="outline" size="sm">
            <ShoppingBag className="h-4 w-4 mr-1.5" />
            Browse Shop
          </Button>
        </Link>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="text-center py-20 premium-card rounded-2xl bg-white">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-slate-50 flex items-center justify-center mb-4">
            <Heart className="h-8 w-8 text-slate-300" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            Your wishlist is empty
          </h3>
          <p className="text-slate-500 mb-6 max-w-md mx-auto">
            Save products you love and come back to them anytime.
          </p>
          <Link href="/shop">
            <Button variant="accent">
              Start Shopping
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistItems.map((item) => (
            <div key={item.id} className="premium-card rounded-2xl bg-white overflow-hidden group">
              <Link href={`/shop/${item.product.slug}`}>
                <div className="relative aspect-[4/3] bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="h-12 w-12 rounded-2xl bg-slate-900/5 flex items-center justify-center">
                    <span className="text-lg font-bold text-slate-300 group-hover:text-amber-400 transition-colors duration-300">ZW</span>
                  </div>
                  {item.product.compareAtPrice && (
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-red-500 text-white text-xs font-bold shadow-sm">
                      -{Math.round((1 - item.product.price / item.product.compareAtPrice) * 100)}%
                    </div>
                  )}
                </div>
              </Link>
              <div className="p-5">
                <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider mb-1.5">
                  {item.product.category.name}
                </p>
                <Link href={`/shop/${item.product.slug}`}>
                  <h3 className="font-semibold text-slate-900 line-clamp-2 leading-snug min-h-[2.5rem] group-hover:text-slate-700 transition-colors">
                    {item.product.title}
                  </h3>
                </Link>
                {item.product.averageRating > 0 && (
                  <div className="flex items-center gap-1.5 mt-2">
                    <Star className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                    <span className="text-sm font-medium text-slate-700">{item.product.averageRating.toFixed(1)}</span>
                    <span className="text-xs text-slate-400">({item.product.reviewCount})</span>
                  </div>
                )}
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-bold text-slate-900">{formatPrice(item.product.price)}</span>
                    {item.product.compareAtPrice && (
                      <span className="text-sm text-slate-400 line-through">{formatPrice(item.product.compareAtPrice)}</span>
                    )}
                  </div>
                  <WishlistRemoveButton wishlistId={item.id} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
