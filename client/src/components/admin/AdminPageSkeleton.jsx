// Hiện trong lúc trang con (tải lười) đang được tải.
export default function AdminPageSkeleton() {
  return (
    <div role="status" aria-label="Đang tải trang" className="space-y-6">
      <div className="space-y-3 border-b border-base-content/10 pb-5">
        <div className="h-8 w-56 rounded-field bg-base-300 motion-safe:animate-pulse" />
        <div className="h-4 w-96 max-w-full rounded-field bg-base-200 motion-safe:animate-pulse" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-28 rounded-box bg-base-200 motion-safe:animate-pulse"
          />
        ))}
      </div>
      <div className="h-72 rounded-box bg-base-200 motion-safe:animate-pulse" />
    </div>
  );
}
