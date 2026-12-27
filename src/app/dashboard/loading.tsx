export default function DashboardLoading() {
  return (
    <div className="space-y-4" role="status" aria-live="polite" aria-label="جاري تحميل لوحة القيادة">
      <div className="h-8 w-56 animate-pulse rounded-md" style={{ backgroundColor: "var(--bg-elevated)" }} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="card-industrial h-28 animate-pulse"
            style={{ backgroundColor: "var(--bg-surface)" }}
          />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div
          className="card-industrial h-72 animate-pulse lg:col-span-2"
          style={{ backgroundColor: "var(--bg-surface)" }}
        />
        <div
          className="card-industrial h-72 animate-pulse"
          style={{ backgroundColor: "var(--bg-surface)" }}
        />
      </div>
    </div>
  );
}
