export default function Loading() {
  return (
    <>
      <div className="space-y-2">
        <div className="h-8 w-56 animate-pulse rounded-md bg-hairline" />
        <div className="h-4 w-40 animate-pulse rounded-md bg-hairline" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="overflow-hidden rounded-md bg-white">
            <div className="aspect-[4/3] w-full animate-pulse bg-hairline" />
            <div className="h-11 animate-pulse bg-hairline/60" />
            <div className="space-y-2 p-4">
              <div className="h-4 w-3/4 animate-pulse rounded-md bg-hairline" />
              <div className="h-3 w-2/3 animate-pulse rounded-md bg-hairline" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
