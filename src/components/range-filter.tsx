import Link from "next/link";
import { addDays, startOfMonth, today } from "@/lib/format";

type Props = {
  path: string;
  range: { from: string; to: string };
  jobs?: { id: string; name: string }[];
  jobId?: string | null;
};

export function RangeFilter({ path, range, jobs, jobId }: Props) {
  const now = today();
  const presets = [
    ["7 ngày", addDays(now, -6)],
    ["30 ngày", addDays(now, -29)],
    ["Tháng này", startOfMonth(now)],
  ];
  return (
    <div className="flex flex-wrap items-end gap-3">
      {/* key: để ô nhập cập nhật theo URL khi bấm các nút chọn nhanh */}
      <form key={`${range.from}${range.to}${jobId}`} action={path} className="flex flex-wrap items-end gap-3">
        {jobs && (
          <label className="space-y-1 text-sm">
            <span className="block text-muted">Công việc</span>
            <select className="input max-w-56" name="job" defaultValue={jobId ?? ""}>
              <option value="">Tất cả</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="space-y-1 text-sm">
          <span className="block text-muted">Từ ngày</span>
          <input className="input" type="date" name="from" defaultValue={range.from} required />
        </label>
        <label className="space-y-1 text-sm">
          <span className="block text-muted">Đến ngày</span>
          <input className="input" type="date" name="to" defaultValue={range.to} required />
        </label>
        <button className="btn">Lọc</button>
      </form>
      <div className="flex gap-2">
        {presets.map(([label, from]) => {
          const active = range.from === from && range.to === now;
          const query = new URLSearchParams({ from, to: now, ...(jobId ? { job: jobId } : {}) });
          return (
            <Link
              key={label}
              href={`${path}?${query}`}
              aria-current={active ? "true" : undefined}
              className={`btn ${active ? "border-series bg-accent-soft" : ""}`}
            >
              {label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
