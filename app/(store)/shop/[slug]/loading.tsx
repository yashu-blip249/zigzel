export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        {/* Product image */}
        <div className="h-[400px] w-full animate-pulse rounded-lg bg-slate-200 md:h-[500px]" />

        {/* Product info */}
        <div className="space-y-6">
          <div className="h-8 w-3/4 animate-pulse rounded bg-slate-200" />
          <div className="h-7 w-1/4 animate-pulse rounded bg-slate-200" />
          <div className="space-y-2">
            <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-5/6 animate-pulse rounded bg-slate-200" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
          </div>
          <div className="h-12 w-40 animate-pulse rounded-lg bg-slate-200" />
        </div>
      </div>
    </div>
  );
}
