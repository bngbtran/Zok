export default function Loading() {
  return (
    <div role="status" className="space-y-4 motion-safe:animate-pulse">
      <span className="sr-only">Đang tải…</span>
      <div className="h-11 w-56 rounded-xl bg-surface" />
      <div className="h-64 rounded-3xl bg-surface" />
      <div className="h-48 rounded-3xl bg-surface" />
    </div>
  );
}
