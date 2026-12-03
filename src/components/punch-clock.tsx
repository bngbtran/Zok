"use client";

import Link from "next/link";
import { useActionState } from "react";
import { checkIn, checkOut } from "@/app/actions";
import { formatDateTime, formatMinutes } from "@/lib/format";
import { OTHER_COLOR } from "@/lib/job-colors";
import type { EntryWithJob, FormState } from "@/lib/types";
import { useNow } from "@/lib/use-now";
import { FormMessage } from "./form-message";

// Đang nghỉ: nền bạc hà, nút lá. Đang làm: cả khối chuyển sang lá, nút ra màu nắng.
const PANEL = "flex min-h-80 min-w-0 flex-col justify-between gap-6 rounded-3xl p-6 sm:p-8";
const BUTTON =
  "inline-flex h-14 items-center justify-center self-start rounded-2xl px-8 text-base font-bold whitespace-nowrap transition-opacity hover:opacity-90 disabled:opacity-60 max-sm:w-full";

type Props = {
  open: EntryWithJob | null;
  jobs: { id: string; name: string }[];
  colors: Record<string, string>;
  /** Việc chọn sẵn, thường là việc làm gần nhất. */
  defaultJob?: string;
  serverNow: number;
};

export function PunchClock({ open, jobs, colors, defaultJob, serverNow }: Props) {
  const [state, action, pending] = useActionState(
    (prev: FormState, form: FormData) => (form.has("job_id") ? checkIn(prev, form) : checkOut()),
    {},
  );

  if (open) {
    return (
      <form action={action} className={`${PANEL} bg-la text-white`}>
        <div className="space-y-1">
          <p className="text-2xl font-bold tracking-tight break-words">{open.jobs.name}</p>
          <p className="font-medium text-bacha">Vào lúc {formatDateTime(open.check_in)}</p>
        </div>
        <Elapsed key={open.id} since={Date.parse(open.check_in)} serverNow={serverNow} />
        <div className="space-y-3">
          <FormMessage state={state} plain />
          <button className={`${BUTTON} bg-nang text-dem focus-visible:outline-white`} disabled={pending}>
            {pending ? "Đang lưu…" : "Chấm công ra"}
          </button>
        </div>
      </form>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className={`${PANEL} bg-bacha text-dem`}>
        <div className="space-y-2">
          <h2 className="text-2xl">Bạn chưa có công việc nào đang hoạt động.</h2>
          <p className="font-medium">Thêm một công việc rồi quay lại đây để chấm công.</p>
          <FormMessage state={state} plain />
        </div>
        <Link href="/jobs" className={`${BUTTON} bg-la text-white`}>
          Thêm công việc
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className={`${PANEL} bg-bacha text-dem`}>
      <fieldset className="min-w-0 space-y-4">
        <legend className="text-2xl font-bold tracking-tight">Bạn sắp làm việc gì?</legend>
        <div className="relative -m-1 flex max-h-44 flex-wrap gap-2 overflow-y-auto p-1">
          {jobs.map((job) => (
            <label
              key={job.id}
              className="flex min-h-11 max-w-full cursor-pointer items-center gap-2.5 rounded-xl bg-white/70 px-4 py-2 text-sm font-bold transition-colors hover:bg-white has-checked:bg-dem has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-la"
            >
              <input
                type="radio"
                name="job_id"
                value={job.id}
                defaultChecked={job.id === (defaultJob ?? jobs[0].id)}
                required
                className="sr-only"
              />
              <span
                className="size-3 shrink-0 rounded-full ring-2 ring-white"
                style={{ background: colors[job.id] ?? OTHER_COLOR }}
              />
              <span className="min-w-0 break-words">{job.name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="space-y-3">
        <FormMessage state={state} plain />
        <button className={`${BUTTON} bg-la text-white`} disabled={pending}>
          {pending ? "Đang lưu…" : "Chấm công vào"}
        </button>
      </div>
    </form>
  );
}

function Elapsed({ since, serverNow }: { since: number; serverNow: number }) {
  const now = useNow(serverNow);
  return (
    <div className="space-y-3">
      <p role="timer" className="text-5xl leading-tight font-bold tracking-tight sm:text-7xl">
        {formatMinutes(Math.max(0, Math.floor((now - since) / 60_000)))}
      </p>
      <p className="text-sm font-medium text-bacha">
        Tắt trình duyệt hay tắt máy vẫn tính giờ. Xong việc, bạn mở lại Zok và bấm ra.
      </p>
    </div>
  );
}
