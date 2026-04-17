"use client";

import Link from "next/link";
import { Star, Plus, Download } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { ProductImage } from "@/components/product-image";
import { useCartStore } from "@/lib/cart-store";

interface ProductCardProps {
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
    downloadCount?: number;
    isFeatured: boolean;
    membersOnly: boolean;
    category: { name: string };
    seller?: { name: string } | null;
  };
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((s) => s.addItem);

  function handleAddToCart(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      id: product.id,
      type: "product",
      title: product.title,
      price: product.price,
      slug: product.slug,
      imageKey: product.previewImageKey,
    });
  }

  return (
    <Link href={`/shop/${product.slug}`} className="group block">
      <div className="rounded-xl bg-white border border-slate-200 overflow-hidden h-full hover:shadow-md hover:border-slate-300 transition-all duration-200 relative">
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden">
          <ProductImage
            category={product.category.name}
            title={product.title}
            className="h-full w-full"
          />
          {product.compareAtPrice && (
            <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-red-500 text-white text-[10px] font-bold shadow-sm">
              -{Math.round((1 - product.price / product.compareAtPrice) * 100)}%
            </div>
          )}
          {product.isFeatured && !product.compareAtPrice && (
            <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-amber-500 text-white text-[10px] font-bold shadow-sm">
              Featured
            </div>
          )}
          {/* Add to cart button on hover */}
          <button
            onClick={handleAddToCart}
            className="absolute bottom-2 right-2 h-8 w-8 rounded-full bg-white shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-amber-500 hover:text-white text-slate-700"
            aria-label="Add to cart"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-3">
          <p className="text-[10px] font-semibold text-amber-600 uppercase tracking-wider mb-0.5">
            {product.category.name}
          </p>
          <h3 className="font-semibold text-sm text-slate-900 line-clamp-2 leading-snug min-h-[2.5em] group-hover:text-amber-600 transition-colors">
            {product.title}
          </h3>
          {product.seller?.name && (
            <p className="text-[11px] text-slate-400 mt-0.5">
              by {product.seller.name}
            </p>
          )}
          {product.averageRating > 0 && (
            <div className="flex items-center gap-1 mt-1.5">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-3 w-3 ${
                      s <= Math.round(product.averageRating)
                        ? "text-amber-400 fill-amber-400"
                        : "text-slate-200 fill-slate-200"
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] text-slate-400">
                ({product.reviewCount})
              </span>
            </div>
          )}
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-base font-bold text-slate-900">
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice && (
              <span className="text-xs text-slate-400 line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>
          {typeof product.downloadCount === "number" && product.downloadCount > 0 && (
            <div className="flex items-center gap-1 mt-1">
              <Download className="h-3 w-3 text-slate-300" />
              <span className="text-[11px] text-slate-400">
                {product.downloadCount.toLocaleString()} downloads
              </span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
