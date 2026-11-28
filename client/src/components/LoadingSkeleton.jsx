export function PageSkeleton({ rows = 5 }) {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-24 rounded-md bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141]"
          />
        ))}
      </div>
      <div className="rounded-md bg-white dark:bg-[#242424] border border-slate-200 dark:border-[#414141] p-4 space-y-3">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="h-9 rounded bg-slate-100 dark:bg-[#303030]" />
        ))}
      </div>
    </div>
  );
}
