export function HomeSkeleton() {
  return (
    <div className="bg-white animate-pulse" aria-busy="true" aria-label="Loading homepage">
      {/* Hero skeleton */}
      <div className="bg-[#0C2250] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="h-3.5 w-40 bg-white/20 rounded" />
          <div className="h-10 sm:h-14 w-full max-w-xl bg-white/25 rounded-lg" />
          <div className="h-5 w-full max-w-lg bg-white/15 rounded" />
          <div className="pt-3 flex flex-wrap gap-3">
            <div className="h-12 w-40 bg-[#D81B60]/60 rounded-[10px]" />
            <div className="h-12 w-36 bg-white/15 rounded-[10px]" />
          </div>
          <div className="mt-8 bg-white/95 rounded-[16px] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 max-w-5xl">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-11 bg-slate-200 rounded-[10px]" />
            ))}
          </div>
        </div>
      </div>

      {/* Stats strip skeleton */}
      <div className="bg-[#F5F8FC] border-b border-slate-200/70 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-8 w-24 bg-slate-200 rounded" />
              <div className="h-3.5 w-32 bg-slate-200/80 rounded" />
            </div>
          ))}
        </div>
      </div>

      {/* Services & packages skeleton */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
        {[4, 4].map((count, sIdx) => (
          <section key={sIdx} className="space-y-6">
            <div className="space-y-2.5">
              <div className="h-3 w-24 bg-slate-200 rounded" />
              <div className="h-8 w-64 bg-slate-200 rounded" />
              <div className="h-1 w-14 bg-[#C8921F]/50 rounded-full" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Array.from({ length: count }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-[16px] overflow-hidden bg-white border border-slate-100 shadow-[0_4px_20px_rgba(18,48,107,0.06)]"
                >
                  <div className="aspect-[16/10] bg-slate-200" />
                  <div className="p-5 space-y-3">
                    <div className="h-5 w-3/4 bg-slate-200 rounded" />
                    <div className="h-3.5 w-full bg-slate-200/80 rounded" />
                    <div className="h-3.5 w-2/3 bg-slate-200/80 rounded" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

export function CardGridSkeleton({
  columns = 3,
  cards = 6,
  withFilterBar = false,
  withSidebar = false,
}: {
  columns?: 3 | 4;
  cards?: number;
  withFilterBar?: boolean;
  withSidebar?: boolean;
}) {
  const gridCols =
    columns === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <div className="bg-[#F5F8FC] min-h-screen py-12 md:py-16 animate-pulse" aria-busy="true" aria-label="Loading list">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-2.5 max-w-2xl">
          <div className="h-3 w-24 bg-slate-200 rounded" />
          <div className="h-9 w-64 bg-slate-200 rounded" />
          <div className="h-4 w-96 max-w-full bg-slate-200/80 rounded" />
          <div className="h-1 w-14 bg-[#C8921F]/50 rounded-full" />
        </div>

        {withFilterBar && (
          <div className="bg-white rounded-[16px] p-4 sm:p-5 shadow-[0_4px_20px_rgba(18,48,107,0.06)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-5 h-11 bg-slate-200 rounded-[10px]" />
            <div className="lg:col-span-3 h-11 bg-slate-200 rounded-[10px]" />
            <div className="lg:col-span-3 h-11 bg-slate-200 rounded-[10px]" />
            <div className="lg:col-span-1 h-11 bg-slate-200 rounded-[10px]" />
          </div>
        )}

        <div className={withSidebar ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start' : ''}>
          {withSidebar && (
            <div className="lg:col-span-3 bg-white rounded-[16px] p-5 shadow-[0_4px_20px_rgba(18,48,107,0.06)] space-y-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <div className="h-3 w-20 bg-slate-200 rounded" />
                  <div className="h-11 w-full bg-slate-200/80 rounded-[10px]" />
                </div>
              ))}
            </div>
          )}

          <div className={withSidebar ? 'lg:col-span-9' : ''}>
            <div className={`grid ${gridCols} gap-6`}>
              {Array.from({ length: cards }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-[16px] overflow-hidden bg-white shadow-[0_4px_20px_rgba(18,48,107,0.06)]"
                >
                  <div className="aspect-[16/10] bg-slate-200" />
                  <div className="p-5 space-y-3">
                    <div className="h-3 w-24 bg-slate-200 rounded" />
                    <div className="h-5 w-4/5 bg-slate-200 rounded" />
                    <div className="h-3.5 w-full bg-slate-200/80 rounded" />
                    <div className="h-3.5 w-2/3 bg-slate-200/80 rounded" />
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div className="h-5 w-20 bg-slate-200 rounded" />
                      <div className="h-5 w-24 bg-slate-200 rounded" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DetailPageSkeleton() {
  return (
    <div className="bg-[#F5F8FC] min-h-screen py-10 md:py-14 animate-pulse" aria-busy="true" aria-label="Loading details">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-[16px] overflow-hidden shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
              <div className="aspect-[16/9] bg-slate-200" />
              <div className="p-6 md:p-8 space-y-4">
                <div className="h-3.5 w-32 bg-slate-200 rounded" />
                <div className="h-8 w-3/4 bg-slate-200 rounded" />
                <div className="h-4 w-48 bg-slate-200/80 rounded" />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#F5F8FC] rounded-[14px] p-5 mt-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <div className="h-3 w-16 bg-slate-200 rounded" />
                      <div className="h-5 w-28 bg-slate-200 rounded" />
                    </div>
                  ))}
                </div>
                <div className="space-y-2.5 pt-3">
                  <div className="h-4 w-full bg-slate-200/80 rounded" />
                  <div className="h-4 w-11/12 bg-slate-200/80 rounded" />
                  <div className="h-4 w-4/5 bg-slate-200/80 rounded" />
                </div>
              </div>
            </div>
            <div className="bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.08)] p-6 md:p-8 space-y-4">
              <div className="h-6 w-48 bg-slate-200 rounded" />
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex gap-3">
                  <div className="w-14 h-9 bg-slate-200 rounded-[8px] shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-1/2 bg-slate-200 rounded" />
                    <div className="h-3.5 w-full bg-slate-200/80 rounded" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4 bg-white rounded-[16px] shadow-[0_4px_20px_rgba(18,48,107,0.1)] p-6 space-y-4">
            <div className="pb-4 border-b border-slate-100 space-y-2">
              <div className="h-3 w-32 bg-slate-200 rounded" />
              <div className="h-8 w-36 bg-slate-200 rounded" />
            </div>
            <div className="h-5 w-44 bg-slate-200 rounded" />
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-11 w-full bg-slate-200/80 rounded-[10px]" />
            ))}
            <div className="h-24 w-full bg-slate-200/80 rounded-[10px]" />
            <div className="h-12 w-full bg-[#D81B60]/50 rounded-[10px]" />
          </aside>
        </div>
      </div>
    </div>
  );
}

export function ArticleDetailSkeleton() {
  return (
    <div className="bg-[#F5F8FC] min-h-screen py-10 md:py-14 animate-pulse" aria-busy="true" aria-label="Loading article">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-[16px] overflow-hidden shadow-[0_4px_20px_rgba(18,48,107,0.08)]">
          <div className="aspect-[16/9] bg-slate-200" />
          <div className="p-6 md:p-10 space-y-4">
            <div className="h-3 w-28 bg-slate-200 rounded" />
            <div className="h-9 w-5/6 bg-slate-200 rounded" />
            <div className="flex gap-4">
              <div className="h-3.5 w-28 bg-slate-200/80 rounded" />
              <div className="h-3.5 w-20 bg-slate-200/80 rounded" />
            </div>
            <div className="pt-4 space-y-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className={`h-4 bg-slate-200/80 rounded ${i % 4 === 3 ? 'w-2/3' : 'w-full'}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AccountListSkeleton({ rows = 2 }: { rows?: number }) {
  return (
    <div className="space-y-3 animate-pulse" aria-busy="true" aria-label="Loading items">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="border border-slate-200 rounded-[12px] p-3.5 flex items-center gap-3">
          <div className="w-20 h-16 bg-slate-200 rounded-[8px] shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-3/5 bg-slate-200 rounded" />
            <div className="h-3 w-2/5 bg-slate-200/80 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}
