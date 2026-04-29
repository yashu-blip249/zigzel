"use client";

import {
  Shirt,
  Coffee,
  Smartphone,
  Image,
  Sticker,
  Frame,
  ShoppingBag,
  Box,
  Lamp,
  Watch,
  Palette,
  Sparkles,
  Package,
} from "lucide-react";

interface ProductImageProps {
  category: string;
  title: string;
  className?: string;
}

const categoryConfig: Record<
  string,
  { gradient: string; icon: typeof Shirt; secondaryIcon: typeof Shirt }
> = {
  "t-shirts": { gradient: "from-blue-600 to-indigo-600", icon: Shirt, secondaryIcon: Palette },
  "hoodies": { gradient: "from-indigo-600 to-purple-600", icon: Shirt, secondaryIcon: Sparkles },
  "mugs": { gradient: "from-amber-500 to-orange-500", icon: Coffee, secondaryIcon: Palette },
  "phone-cases": { gradient: "from-violet-600 to-purple-500", icon: Smartphone, secondaryIcon: Sparkles },
  "posters-art": { gradient: "from-rose-500 to-pink-500", icon: Image, secondaryIcon: Frame },
  "posters & art": { gradient: "from-rose-500 to-pink-500", icon: Image, secondaryIcon: Frame },
  "stickers": { gradient: "from-green-500 to-emerald-500", icon: Sticker, secondaryIcon: Sparkles },
  "canvas-prints": { gradient: "from-orange-500 to-red-500", icon: Frame, secondaryIcon: Image },
  "canvas prints": { gradient: "from-orange-500 to-red-500", icon: Frame, secondaryIcon: Image },
  "tote-bags": { gradient: "from-teal-500 to-cyan-500", icon: ShoppingBag, secondaryIcon: Palette },
  "tote bags": { gradient: "from-teal-500 to-cyan-500", icon: ShoppingBag, secondaryIcon: Palette },
  "3d-designs": { gradient: "from-cyan-500 to-blue-500", icon: Box, secondaryIcon: Sparkles },
  "3d designs": { gradient: "from-cyan-500 to-blue-500", icon: Box, secondaryIcon: Sparkles },
  "home-decor": { gradient: "from-pink-500 to-rose-500", icon: Lamp, secondaryIcon: Palette },
  "home decor": { gradient: "from-pink-500 to-rose-500", icon: Lamp, secondaryIcon: Palette },
  "accessories": { gradient: "from-slate-600 to-gray-700", icon: Watch, secondaryIcon: Sparkles },
  "all-over-prints": { gradient: "from-fuchsia-500 to-violet-500", icon: Palette, secondaryIcon: Shirt },
};

function getConfig(category: string) {
  const key = category.toLowerCase().trim();
  if (categoryConfig[key]) return categoryConfig[key];
  for (const [k, v] of Object.entries(categoryConfig)) {
    if (key.includes(k) || k.includes(key)) return v;
  }
  return { gradient: "from-gray-700 to-gray-500", icon: Package, secondaryIcon: Palette };
}

export function ProductImage({
  category,
  title,
  className = "",
}: ProductImageProps) {
  const config = getConfig(category);
  const Icon = config.icon;
  const SecondaryIcon = config.secondaryIcon;

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${config.gradient} group/img flex flex-col items-center justify-center ${className}`}
      aria-label={`${title} - ${category}`}
    >
      {/* Subtle noise texture overlay */}
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      {/* Decorative pattern */}
      <div
        className="absolute inset-0 opacity-[0.06] pointer-events-none"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.5) 10px, rgba(255,255,255,0.5) 11px)",
        }}
      />

      {/* Secondary decorative icon */}
      <div className="absolute top-3 right-3 opacity-20 pointer-events-none">
        <SecondaryIcon className="h-8 w-8 text-white" />
      </div>

      {/* Light glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 rounded-full bg-white/10 blur-2xl" />

      {/* Product icon + title */}
      <div className="relative z-10 flex flex-col items-center gap-3 px-4">
        <div className="h-16 w-16 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20 shadow-lg">
          <Icon className="h-8 w-8 text-white drop-shadow-md" />
        </div>
        <p className="text-white/90 text-[11px] font-semibold leading-tight text-center line-clamp-2 max-w-[85%] drop-shadow-sm">
          {title}
        </p>
      </div>

      {/* Bottom gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />

      {/* Category label */}
      <div className="absolute top-2.5 left-2.5 z-10">
        <span className="text-[9px] font-bold uppercase tracking-widest text-white/60">
          {category}
        </span>
      </div>

      {/* POD badge */}
      <div className="absolute bottom-2.5 right-2.5 z-10">
        <span className="text-[8px] font-bold uppercase tracking-wider text-white/80 bg-white/20 backdrop-blur-sm px-1.5 py-0.5 rounded-full">
          POD
        </span>
      </div>

      {/* Hover shimmer */}
      <div className="absolute inset-0 opacity-0 group-hover/img:opacity-100 transition-opacity duration-700 pointer-events-none">
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.25) 50%, transparent 60%)",
            backgroundSize: "200% 100%",
            animation: "shimmer 1.8s ease-in-out infinite",
          }}
        />
      </div>
    </div>
  );
}
