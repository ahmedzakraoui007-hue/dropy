export default function Loading() {
  const bar = "animate-pulse rounded-lg bg-mist";
  return (
    <div className="space-y-6" aria-busy="true">
      <div className={`${bar} h-24`} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`${bar} h-28`} />
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`${bar} h-20`} />
        ))}
      </div>
      <div className={`${bar} h-56`} />
    </div>
  );
}
