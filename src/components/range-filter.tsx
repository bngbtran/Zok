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
    <div className="card flex flex-wrap items-end justify-between gap-4 sm:py-5">
      {/* key: để ô nhập cập nhật theo URL khi bấm các nút chọn nhanh */}
      <form
        key={`${range.from}${range.to}${jobId}`}
        action={path}
        className="grid w-full grid-cols-2 items-end gap-3 sm:flex sm:w-auto sm:flex-wrap"
      >
        {jobs && (
          <label className="field max-sm:col-span-2">
            <span className="text-muted">Công việc</span>
            <select className="input sm:w-48" name="job" defaultValue={jobId ?? ""}>
              <option value="">Tất cả</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="field min-w-0">
          <span className="text-muted">Từ ngày</span>
          <input className="input max-sm:px-2.5" type="date" name="from" defaultValue={range.from} required />
        </label>
        <label className="field min-w-0">
          <span className="text-muted">Đến ngày</span>
          <input className="input max-sm:px-2.5" type="date" name="to" defaultValue={range.to} required />
        </label>
        <button className="btn max-sm:col-span-2">Lọc</button>
      </form>
      <div className="flex gap-2 max-sm:w-full">
        {presets.map(([label, from]) => {
          const active = range.from === from && range.to === now;
          const query = new URLSearchParams({ from, to: now, ...(jobId ? { job: jobId } : {}) });
          return (
            <Link
              key={label}
              href={`${path}?${query}`}
              aria-current={active ? "true" : undefined}
              className={`flex h-11 flex-1 items-center justify-center rounded-xl px-4 text-sm font-bold whitespace-nowrap transition-colors max-sm:px-2 ${
                active ? "bg-accent text-white" : "bg-tint text-ink hover:bg-accent-soft"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
