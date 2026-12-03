"use client";

import Link from "next/link";
import { useActionState } from "react";
import { checkIn, checkOut } from "@/app/actions";
import { formatMinutes } from "@/lib/format";
import type { EntryWithJob, FormState } from "@/lib/types";
import { useNow } from "@/lib/use-now";
import { FormMessage } from "./form-message";

// Đang nghỉ: nền bạc hà, nút lá. Đang làm: cả khối chuyển sang lá, nút ra màu nắng.
const PANEL =
  "flex min-h-[calc(100dvh-15.5rem)] min-w-0 flex-col items-center justify-center gap-8 rounded-3xl p-6 text-center sm:p-10 lg:min-h-[calc(100dvh-5.25rem)]";
const BUTTON =
  "inline-flex h-16 w-full max-w-sm items-center justify-center rounded-2xl px-8 text-lg font-bold transition-opacity hover:opacity-90 disabled:opacity-60";

type Props = {
  open: EntryWithJob | null;
  jobs: { id: string; name: string }[];
  /** Việc chọn sẵn, thường là việc làm gần nhất. */
  defaultJob?: string;
  serverNow: number;
};

export function PunchClock({ open, jobs, defaultJob, serverNow }: Props) {
  const [state, action, pending] = useActionState(
    (prev: FormState, form: FormData) => (form.has("job_id") ? checkIn(prev, form) : checkOut()),
    {},
  );

  if (open) {
    return (
      <form action={action} className={`${PANEL} bg-la text-white`}>
        <div className="max-w-full space-y-3">
          <p className="text-xl font-bold break-words text-bacha">{open.jobs.name}</p>
          <Elapsed key={open.id} since={Date.parse(open.check_in)} serverNow={serverNow} />
        </div>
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

  return (
    <form action={action} className={`${PANEL} bg-bacha text-dem`}>
      <div className="w-full max-w-sm space-y-4">
        <select
          name="job_id"
          aria-label="Công việc"
          className="input h-14 text-left text-base leading-[3.375rem] font-bold"
          defaultValue={defaultJob ?? jobs[0].id}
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

function Elapsed({ since, serverNow }: { since: number; serverNow: number }) {
  const now = useNow(serverNow);
  return (
    <p role="timer" className="text-5xl leading-tight font-bold tracking-tight sm:text-7xl">
      {formatMinutes(Math.max(0, Math.floor((now - since) / 60_000)))}
    </p>
  );
}
