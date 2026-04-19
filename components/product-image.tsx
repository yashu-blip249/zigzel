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
  FileText,
  PenTool,
  Eye,
  Cloud,
  Sunrise,
  Lock,
  Leaf,
  BarChart3,
  Link2,
  Star,
} from "lucide-react";

interface ProductImageProps {
  category: string;
  title: string;
  className?: string;
  fileType?: string;
}

const categoryConfig: Record<
  string,
  { gradient: string; icon: typeof BookOpen; secondaryIcon: typeof BookOpen }
> = {
  "therapy-worksheets": { gradient: "from-blue-600 to-indigo-600", icon: ClipboardList, secondaryIcon: FileText },
  "therapy worksheets": { gradient: "from-blue-600 to-indigo-600", icon: ClipboardList, secondaryIcon: FileText },
  "journals-workbooks": { gradient: "from-amber-500 to-orange-500", icon: BookOpen, secondaryIcon: PenTool },
  "journals & workbooks": { gradient: "from-amber-500 to-orange-500", icon: BookOpen, secondaryIcon: PenTool },
  "meditation-mindfulness": { gradient: "from-purple-600 to-violet-500", icon: Flower2, secondaryIcon: Eye },
  "meditation & mindfulness": { gradient: "from-purple-600 to-violet-500", icon: Flower2, secondaryIcon: Eye },
  "anxiety-stress": { gradient: "from-teal-500 to-cyan-500", icon: Wind, secondaryIcon: Cloud },
  "anxiety & stress": { gradient: "from-teal-500 to-cyan-500", icon: Wind, secondaryIcon: Cloud },
  "depression-mood": { gradient: "from-pink-500 to-orange-400", icon: Sun, secondaryIcon: Sunrise },
  "depression & mood": { gradient: "from-pink-500 to-orange-400", icon: Sun, secondaryIcon: Sunrise },
  "trauma-ptsd": { gradient: "from-slate-700 to-navy-800", icon: Shield, secondaryIcon: Lock },
  "trauma & ptsd": { gradient: "from-slate-700 to-slate-900", icon: Shield, secondaryIcon: Lock },
  "self-care-growth": { gradient: "from-green-500 to-emerald-500", icon: Sprout, secondaryIcon: Leaf },
  "self-care & growth": { gradient: "from-green-500 to-emerald-500", icon: Sprout, secondaryIcon: Leaf },
  "professional-tools": { gradient: "from-slate-600 to-gray-700", icon: Briefcase, secondaryIcon: BarChart3 },
  "professional tools": { gradient: "from-slate-600 to-gray-700", icon: Briefcase, secondaryIcon: BarChart3 },
  "relationship-social": { gradient: "from-pink-500 to-rose-500", icon: Heart, secondaryIcon: Link2 },
  "relationship & social": { gradient: "from-pink-500 to-rose-500", icon: Heart, secondaryIcon: Link2 },
  "children-teens": { gradient: "from-sky-400 to-indigo-500", icon: Sparkles, secondaryIcon: Star },
  "children & teens": { gradient: "from-sky-400 to-indigo-500", icon: Sparkles, secondaryIcon: Star },
};

function getConfig(category: string) {
  const key = category.toLowerCase().trim();
  if (categoryConfig[key]) return categoryConfig[key];
  for (const [k, v] of Object.entries(categoryConfig)) {
    if (key.includes(k) || k.includes(key)) return v;
  }
  return { gradient: "from-gray-700 to-gray-500", icon: BookOpen, secondaryIcon: FileText };
}

/** Returns an inline SVG data URI for a category-specific decorative pattern. */
function getCategoryPattern(category: string): string {
  const key = category.toLowerCase().trim();

  // Dotted grid
  if (key.includes("therapy") || key.includes("worksheet")) {
    return "url(\"data:image/svg+xml,%3Csvg width='20' height='20' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='10' cy='10' r='1.2' fill='white'/%3E%3C/svg%3E\")";
  }
  // Ruled lines
  if (key.includes("journal") || key.includes("workbook")) {
    return "url(\"data:image/svg+xml,%3Csvg width='40' height='16' xmlns='http://www.w3.org/2000/svg'%3E%3Cline x1='0' y1='15' x2='40' y2='15' stroke='white' stroke-width='0.5'/%3E%3C/svg%3E\")";
  }
  // Concentric circles
  if (key.includes("meditation") || key.includes("mindfulness")) {
    return "url(\"data:image/svg+xml,%3Csvg width='80' height='80' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='40' cy='40' r='12' fill='none' stroke='white' stroke-width='0.5'/%3E%3Ccircle cx='40' cy='40' r='24' fill='none' stroke='white' stroke-width='0.5'/%3E%3Ccircle cx='40' cy='40' r='36' fill='none' stroke='white' stroke-width='0.5'/%3E%3C/svg%3E\")";
  }
  // Wave pattern
  if (key.includes("anxiety") || key.includes("stress")) {
    return "url(\"data:image/svg+xml,%3Csvg width='80' height='20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 10 Q20 0 40 10 Q60 20 80 10' fill='none' stroke='white' stroke-width='0.6'/%3E%3C/svg%3E\")";
  }
  // Sun rays
  if (key.includes("depression") || key.includes("mood")) {
    return "url(\"data:image/svg+xml,%3Csvg width='60' height='60' xmlns='http://www.w3.org/2000/svg'%3E%3Cline x1='30' y1='0' x2='30' y2='60' stroke='white' stroke-width='0.4'/%3E%3Cline x1='0' y1='30' x2='60' y2='30' stroke='white' stroke-width='0.4'/%3E%3Cline x1='0' y1='0' x2='60' y2='60' stroke='white' stroke-width='0.4'/%3E%3Cline x1='60' y1='0' x2='0' y2='60' stroke='white' stroke-width='0.4'/%3E%3C/svg%3E\")";
  }
  // Shield / chevron
  if (key.includes("trauma") || key.includes("ptsd")) {
    return "url(\"data:image/svg+xml,%3Csvg width='40' height='24' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 24 L20 8 L40 24' fill='none' stroke='white' stroke-width='0.6'/%3E%3C/svg%3E\")";
  }
  // Leaf / organic
  if (key.includes("self-care") || key.includes("growth")) {
    return "url(\"data:image/svg+xml,%3Csvg width='40' height='40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M20 2 Q32 12 20 38 Q8 12 20 2Z' fill='none' stroke='white' stroke-width='0.5'/%3E%3C/svg%3E\")";
  }
  // Geometric grid
  if (key.includes("professional") || key.includes("tools")) {
    return "url(\"data:image/svg+xml,%3Csvg width='32' height='32' xmlns='http://www.w3.org/2000/svg'%3E%3Crect x='0' y='0' width='32' height='32' fill='none' stroke='white' stroke-width='0.4'/%3E%3C/svg%3E\")";
  }
  // Connected dots
  if (key.includes("relationship") || key.includes("social")) {
    return "url(\"data:image/svg+xml,%3Csvg width='48' height='48' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='8' cy='8' r='2' fill='white'/%3E%3Ccircle cx='40' cy='40' r='2' fill='white'/%3E%3Cline x1='8' y1='8' x2='40' y2='40' stroke='white' stroke-width='0.4'/%3E%3C/svg%3E\")";
  }
  // Playful scattered shapes
  if (key.includes("children") || key.includes("teens")) {
    return "url(\"data:image/svg+xml,%3Csvg width='48' height='48' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='12' cy='12' r='3' fill='none' stroke='white' stroke-width='0.5'/%3E%3Crect x='30' y='28' width='6' height='6' rx='1' fill='none' stroke='white' stroke-width='0.5'/%3E%3Cpolygon points='36,8 39,14 33,14' fill='none' stroke='white' stroke-width='0.5'/%3E%3C/svg%3E\")";
  }
  // Fallback: subtle diagonal dots
  return "url(\"data:image/svg+xml,%3Csvg width='24' height='24' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='12' cy='12' r='1' fill='white'/%3E%3C/svg%3E\")";
}

export function ProductImage({
  category,
  title,
  className = "",
  fileType = "PDF",
}: ProductImageProps) {
  const config = getConfig(category);
  const Icon = config.icon;
  const SecondaryIcon = config.secondaryIcon;
  const pattern = getCategoryPattern(category);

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

      {/* Category-specific decorative pattern layer */}
      <div
        className="absolute inset-0 opacity-[0.08] pointer-events-none"
        style={{ backgroundImage: pattern, backgroundRepeat: "repeat" }}
      />

      {/* Secondary decorative icon (top-right) */}
      <div className="absolute top-3 right-3 opacity-20 pointer-events-none">
        <SecondaryIcon className="h-8 w-8 text-white" />
      </div>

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

      {/* Document preview lines */}
      <div className="absolute bottom-[18%] left-0 right-0 flex flex-col items-center gap-[5px] px-[18%] pointer-events-none">
        <div className="h-[2px] rounded-full bg-white/10" style={{ width: "70%" }} />
        <div className="h-[2px] rounded-full bg-white/10" style={{ width: "90%" }} />
        <div className="h-[2px] rounded-full bg-white/10" style={{ width: "60%" }} />
        <div className="h-[2px] rounded-full bg-white/10" style={{ width: "45%" }} />
      </div>

      {/* Bottom dark gradient for text readability */}
      <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />

      {/* Top-left category label */}
      <div className="absolute top-2.5 left-2.5 z-10">
        <span className="text-[9px] font-bold uppercase tracking-widest text-white/60">
          {category}
        </span>
      </div>

      {/* File type badge (bottom-right) */}
      <div className="absolute bottom-2.5 right-2.5 z-10">
        <span className="text-[8px] font-bold uppercase tracking-wider text-white/80 bg-white/20 backdrop-blur-sm px-1.5 py-0.5 rounded-full">
          {fileType}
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
