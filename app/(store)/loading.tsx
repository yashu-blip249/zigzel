export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Hero banner */}
      <div className="mb-10 h-72 w-full animate-pulse rounded-lg bg-slate-200" />

      {/* Category pills */}
      <div className="mb-10 flex gap-3 overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-8 w-24 shrink-0 animate-pulse rounded-full bg-slate-200" />
        ))}
      </div>

      {/* Product section 1 */}
      <div className="mb-10">
        <div className="mb-4 h-6 w-48 animate-pulse rounded bg-slate-200" />
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="w-56 shrink-0 overflow-hidden rounded-lg border border-slate-200">
              <div className="h-40 w-full animate-pulse bg-slate-200" />
              <div className="space-y-2 p-3">
                <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
                <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Product section 2 */}
      <div>
        <div className="mb-4 h-6 w-40 animate-pulse rounded bg-slate-200" />
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="w-56 shrink-0 overflow-hidden rounded-lg border border-slate-200">
              <div className="h-40 w-full animate-pulse bg-slate-200" />
              <div className="space-y-2 p-3">
                <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200" />
                <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
