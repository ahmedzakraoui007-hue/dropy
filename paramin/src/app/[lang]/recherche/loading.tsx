export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-4 py-6">
      <div className="h-9 w-64 rounded-lg bg-mist" />
      <div className="mt-2 h-4 w-28 rounded bg-mist" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[15rem_1fr]">
        <div className="hidden space-y-3 lg:block">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-6 rounded bg-mist" />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-lg border border-line">
              <div className="aspect-square bg-mist" />
              <div className="space-y-2 p-3.5">
                <div className="h-3 w-16 rounded bg-mist" />
                <div className="h-4 rounded bg-mist" />
                <div className="h-5 w-24 rounded bg-mist" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
