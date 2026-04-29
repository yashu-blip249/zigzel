"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";

const messages = [
  "New: Vintage Design Bundle — 50 templates for $14.99",
  "Creators: Get 20% off Design Tools with code CREATE20",
  "Free shipping on all print-on-demand products",
  "Join 4,800+ creators and designers using Zigzel",
];

export function PromoBanner() {
  const [visible, setVisible] = useState(true);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="relative bg-slate-900 text-white text-center py-2 px-10 text-sm">
      <span className="text-slate-300">
        <span className="text-amber-400 font-semibold">{messages[index]}</span>
      </span>
      <button
        onClick={() => setVisible(false)}
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white transition-colors"
        aria-label="Dismiss banner"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
