"use client";

import { useToast } from "@/lib/use-toast";
import { X } from "lucide-react";

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const bg =
          toast.variant === "success"
            ? "bg-green-600"
            : toast.variant === "error"
              ? "bg-red-600"
              : "bg-slate-800";

        return (
          <div
            key={toast.id}
            className={`${bg} text-white rounded-lg shadow-lg px-4 py-3 flex items-start gap-3 pointer-events-auto animate-in slide-in-from-right-full duration-300`}
          >
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold">{toast.title}</p>
              {toast.description && (
                <p className="text-xs text-white/80 mt-0.5">{toast.description}</p>
              )}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="shrink-0 p-0.5 rounded hover:bg-white/20 transition-colors"
              aria-label="Dismiss"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
