export default function Loading() {
  return (
    <>
      <div className="space-y-2">
        <div className="h-8 w-56 animate-pulse rounded-md bg-slate-200" />
        <div className="h-4 w-40 animate-pulse rounded-md bg-slate-200" />
      </div>
      <div className="h-44 animate-pulse rounded-lg bg-slate-200" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm"
          >
            <div className="aspect-video w-full animate-pulse bg-slate-200" />
            <div className="space-y-2 p-4">
              <div className="h-4 w-3/4 animate-pulse rounded-md bg-slate-200" />
              <div className="h-5 w-1/2 animate-pulse rounded-md bg-slate-200" />
              <div className="h-3 w-1/3 animate-pulse rounded-md bg-slate-200" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
