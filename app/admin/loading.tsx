export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Stat cards */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="rounded-lg border border-slate-200 p-5">
            <div className="mb-3 h-4 w-1/2 animate-pulse rounded bg-slate-200" />
            <div className="h-7 w-2/3 animate-pulse rounded bg-slate-200" />
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="h-72 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-72 animate-pulse rounded-lg bg-slate-200" />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border border-slate-200">
        <div className="border-b border-slate-200 bg-slate-50 px-6 py-3">
          <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 border-b border-slate-100 px-6 py-4 last:border-0">
            <div className="h-4 w-1/4 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-1/6 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-1/6 animate-pulse rounded bg-slate-200" />
          </div>
        ))}
      </div>
    </div>
  );
}
