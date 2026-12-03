"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { checkIn, checkOut } from "@/app/actions";
import { dayOf, formatDate, formatMinutes } from "@/lib/format";
import type { EntryWithJob, FormState } from "@/lib/types";
import { useNow } from "@/lib/use-now";
import { FormMessage } from "./form-message";

// Đang nghỉ: nền bạc hà, nút lá. Đang làm: cả khối chuyển sang lá, nút ra màu nắng.
const PANEL =
  "flex min-h-96 min-w-0 flex-col items-center justify-center gap-8 rounded-3xl p-6 text-center sm:p-10 lg:min-h-[calc(100dvh-13.5rem)]";
const BUTTON =
  "inline-flex h-16 w-full max-w-sm items-center justify-center rounded-2xl px-8 text-lg font-bold transition-opacity hover:opacity-90 disabled:opacity-60";

type Range = { from: string; to: string };
type Props = {
  open: EntryWithJob | null;
  jobs: { id: string; name: string }[];
  /** Việc chọn sẵn, thường là việc làm gần nhất. */
  defaultJob?: string;
  range: Range;
  /** Số phút của các lượt đã xong trong khoảng ngày, theo từng công việc. */
  minutes: Record<string, number>;
  serverNow: number;
};

export function PunchClock({ open, jobs, defaultJob, range, minutes, serverNow }: Props) {
  const [picked, setPicked] = useState<string | null>(null);
  const [state, action, pending] = useActionState(
    (prev: FormState, form: FormData) => (form.has("job_id") ? checkIn(prev, form) : checkOut()),
    {},
  );

  if (open) {
    return (
      <form action={action} className={`${PANEL} bg-la text-white`}>
        <p className="max-w-full text-2xl font-bold tracking-tight break-words">{open.jobs.name}</p>
        <Running key={open.id} open={open} range={range} done={minutes[open.job_id] ?? 0} serverNow={serverNow} />
        <button className={`${BUTTON} bg-nang text-dem focus-visible:outline-white`} disabled={pending}>
          {pending ? "Đang lưu…" : "Chấm công ra"}
        </button>
        {state.error && <FormMessage state={state} plain />}
      </form>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className={`${PANEL} bg-bacha text-dem`}>
        <p className="text-2xl font-bold tracking-tight">Thêm một công việc để bắt đầu chấm công.</p>
        <Link href="/jobs" className={`${BUTTON} bg-la text-white`}>
          Thêm công việc
        </Link>
        <FormMessage state={state} plain />
      </div>
    );
  }

  const initial = defaultJob ?? jobs[0].id;
  return (
    // React đưa ô chọn về mặc định sau khi gửi form, nên bỏ luôn lựa chọn đang nhớ.
    <form action={action} onReset={() => setPicked(null)} className={`${PANEL} bg-bacha text-dem`}>
      <Total label={rangeLabel(range)} minutes={minutes[picked ?? initial] ?? 0} />
      <div className="w-full max-w-sm space-y-4">
        <select
          name="job_id"
          aria-label="Công việc"
          className="input h-14 text-left text-base leading-[3.375rem] font-bold"
          defaultValue={picked ?? initial}
          onChange={(event) => setPicked(event.target.value)}
        >
          {jobs.map((job) => (
            <option key={job.id} value={job.id}>
              {job.name}
            </option>
          ))}
        </select>
        <button className={`${BUTTON} bg-la text-white`} disabled={pending}>
          {pending ? "Đang lưu…" : "Chấm công vào"}
        </button>
      </div>
      <FormMessage state={state} plain />
      <Link href="/jobs" className="text-sm font-semibold underline underline-offset-4 hover:no-underline">
        Thêm, sửa công việc
      </Link>
    </form>
  );
}

const rangeLabel = ({ from, to }: Range) =>
  from === to ? `Tổng ngày ${formatDate(from)}` : `Tổng từ ${formatDate(from)} đến ${formatDate(to)}`;

function Total({ label, minutes }: { label: string; minutes: number }) {
  return (
    <div className="space-y-1">
      <p className="text-sm font-semibold opacity-80">{label}</p>
      <p className="text-4xl leading-tight font-bold tracking-tight sm:text-5xl">{formatMinutes(minutes)}</p>
    </div>
  );
}

type RunningProps = { open: EntryWithJob; range: Range; done: number; serverNow: number };

/** Tổng cộng cả lượt đang chạy nếu lượt đó bắt đầu trong khoảng ngày, giống cách báo cáo xếp ngày. */
function Running({ open, range, done, serverNow }: RunningProps) {
  const now = useNow(serverNow);
  const current = Math.max(0, Math.floor((now - Date.parse(open.check_in)) / 60_000));
  const day = dayOf(open.check_in);
  const counted = day >= range.from && day <= range.to;
  return (
    <div role="timer" className="flex flex-wrap justify-center gap-x-14 gap-y-6">
      <Total label="Lượt này" minutes={current} />
      <Total label={rangeLabel(range)} minutes={done + (counted ? current : 0)} />
    </div>
  );
}
