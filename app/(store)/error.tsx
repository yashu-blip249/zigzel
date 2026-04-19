"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function StoreError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <svg
        className="mb-6 h-16 w-16 text-amber-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
        />
      </svg>
      <h2 className="mb-2 text-2xl font-semibold text-slate-900">
        Something went wrong
      </h2>
      <p className="mb-8 max-w-md text-sm text-slate-900">
        We&apos;re having trouble loading this page. Please try again.
      </p>
      <div className="flex items-center gap-4">
        <button
          onClick={reset}
          className="rounded-full bg-amber-500 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-amber-600"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="text-sm font-medium text-slate-900 underline underline-offset-4 transition-colors hover:text-slate-700"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
