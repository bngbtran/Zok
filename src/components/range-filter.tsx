import Form from "next/form";
import Link from "next/link";
import { addDays, startOfMonth, today } from "@/lib/format";
import { rangeQuery } from "@/lib/params";
import type { Range } from "@/lib/types";
import { DateInput } from "./date-input";

type Props = {
  path: string;
  range: Range;
  jobs?: { id: string; name: string }[];
  /** Có jobId mà không có jobs: giữ nguyên công việc, không cho chọn ở đây. */
  jobId?: string | null;
};

export function RangeFilter({ path, range, jobs, jobId }: Props) {
  const now = today();
  const presets: [label: string, range: Range][] = [
    ["7 ngày", { from: addDays(now, -6), to: now }],
    ["30 ngày", { from: addDays(now, -29), to: now }],
    ["Tháng này", { from: startOfMonth(now), to: now }],
    ["Từ trước đến nay", { from: "", to: "", all: true }],
  ];
  return (
    <div className="card flex flex-wrap items-end justify-between gap-4 sm:py-5">
      {/* key: để ô nhập cập nhật theo URL khi bấm các nút chọn nhanh */}
      <Form
        key={`${range.from}${range.to}${jobId}`}
        action={path}
        className="grid w-full grid-cols-2 items-end max-[350px]:grid-cols-1 gap-3 sm:flex sm:w-auto sm:flex-wrap"
      >
        {jobs && (
          <label className="field max-sm:col-span-full">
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
        {!jobs && jobId && <input type="hidden" name="job" value={jobId} />}
        <DateInput name="from" label="Từ ngày" defaultValue={range.from} />
        <DateInput name="to" label="Đến ngày" defaultValue={range.to} />
        <button className="btn max-sm:col-span-full">Lọc</button>
      </Form>
      <div className="flex gap-2 max-sm:grid max-sm:w-full max-sm:grid-cols-2">
        {presets.map(([label, preset]) => {
          const active = preset.all ? range.all : !range.all && range.from === preset.from && range.to === preset.to;
          const query = new URLSearchParams({ ...rangeQuery(preset), ...(jobId ? { job: jobId } : {}) });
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
