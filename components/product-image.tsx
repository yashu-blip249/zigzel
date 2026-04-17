"use client";

import {
  BookOpen,
  ClipboardList,
  Flower2,
  Wind,
  Sun,
  Shield,
  Sprout,
  Briefcase,
  Heart,
  Sparkles,
} from "lucide-react";

interface ProductImageProps {
  category: string;
  title: string;
  className?: string;
}

const categoryConfig: Record<
  string,
  { gradient: string; icon: typeof BookOpen }
> = {
  "therapy-worksheets": { gradient: "from-blue-600 to-indigo-600", icon: ClipboardList },
  "therapy worksheets": { gradient: "from-blue-600 to-indigo-600", icon: ClipboardList },
  "journals-workbooks": { gradient: "from-amber-500 to-orange-500", icon: BookOpen },
  "journals & workbooks": { gradient: "from-amber-500 to-orange-500", icon: BookOpen },
  "meditation-mindfulness": { gradient: "from-purple-600 to-violet-500", icon: Flower2 },
  "meditation & mindfulness": { gradient: "from-purple-600 to-violet-500", icon: Flower2 },
  "anxiety-stress": { gradient: "from-teal-500 to-cyan-500", icon: Wind },
  "anxiety & stress": { gradient: "from-teal-500 to-cyan-500", icon: Wind },
  "depression-mood": { gradient: "from-pink-500 to-orange-400", icon: Sun },
  "depression & mood": { gradient: "from-pink-500 to-orange-400", icon: Sun },
  "trauma-ptsd": { gradient: "from-slate-700 to-navy-800", icon: Shield },
  "trauma & ptsd": { gradient: "from-slate-700 to-slate-900", icon: Shield },
  "self-care-growth": { gradient: "from-green-500 to-emerald-500", icon: Sprout },
  "self-care & growth": { gradient: "from-green-500 to-emerald-500", icon: Sprout },
  "professional-tools": { gradient: "from-slate-600 to-gray-700", icon: Briefcase },
  "professional tools": { gradient: "from-slate-600 to-gray-700", icon: Briefcase },
  "relationship-social": { gradient: "from-pink-500 to-rose-500", icon: Heart },
  "relationship & social": { gradient: "from-pink-500 to-rose-500", icon: Heart },
  "children-teens": { gradient: "from-sky-400 to-indigo-500", icon: Sparkles },
  "children & teens": { gradient: "from-sky-400 to-indigo-500", icon: Sparkles },
};

function getConfig(category: string) {
  const key = category.toLowerCase().trim();
  // Try exact match first
  if (categoryConfig[key]) return categoryConfig[key];
  // Try partial match
  for (const [k, v] of Object.entries(categoryConfig)) {
    if (key.includes(k) || k.includes(key)) return v;
  }
  return { gradient: "from-gray-700 to-gray-500", icon: BookOpen };
}

export function ProductImage({ category, title, className = "" }: ProductImageProps) {
  const config = getConfig(category);
  const Icon = config.icon;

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

      {/* Diagonal stripe pattern for depth */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.5) 10px, rgba(255,255,255,0.5) 11px)",
        }}
      />

      {/* Light glow behind the icon */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full bg-white/10 blur-2xl" />

      {/* Product type icon */}
      <div className="relative z-10 flex flex-col items-center gap-3 px-4">
        <div className="h-14 w-14 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20 shadow-lg">
          <Icon className="h-7 w-7 text-white drop-shadow-md" />
        </div>

        {/* Title on cover */}
        <p className="text-white/90 text-[11px] font-semibold leading-tight text-center line-clamp-2 max-w-[85%] drop-shadow-sm">
          {title}
        </p>
      </div>

      {/* Bottom dark gradient for text readability */}
      <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />

      {/* Top-left category label */}
      <div className="absolute top-2.5 left-2.5 z-10">
        <span className="text-[9px] font-bold uppercase tracking-widest text-white/60">
          {category}
        </span>
      </div>

      {/* Shimmer overlay on hover */}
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
