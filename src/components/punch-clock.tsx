"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { checkIn, checkOut } from "@/app/actions";
import { formatClock, formatDateTime } from "@/lib/format";
import type { EntryWithJob, FormState } from "@/lib/types";
import { FormMessage } from "./form-message";

// Khối chấm công luôn nền mận: nút vào màu cốm, nút ra màu hồng.
const PANEL = "rounded-2xl bg-man p-6 text-white sm:p-10";
const BUTTON =
  "inline-flex items-center justify-center rounded-lg px-6 py-3.5 text-base font-semibold whitespace-nowrap text-man transition-opacity hover:opacity-90 focus-visible:outline-white disabled:opacity-60";

type Props = {
  open: EntryWithJob | null;
  jobs: { id: string; name: string }[];
  /** Giờ server lúc render, để đồng hồ không lệch khi máy người dùng sai giờ. */
  serverNow: number;
};

export function PunchClock({ open, jobs, serverNow }: Props) {
  const [state, action, pending] = useActionState(
    (prev: FormState, form: FormData) => (form.has("job_id") ? checkIn(prev, form) : checkOut()),
    {},
  );

  if (open) {
    return (
      <form action={action} className={`${PANEL} grid items-end gap-6 sm:grid-cols-[1fr_auto]`}>
        <div className="min-w-0 space-y-3">
          <p className="text-lg font-semibold break-words">{open.jobs.name}</p>
          <Timer key={open.id} since={Date.parse(open.check_in)} serverNow={serverNow} />
          <p className="text-sm text-man-soft">Vào lúc {formatDateTime(open.check_in)}</p>
          <FormMessage state={state} onMan />
        </div>
        <button className={`${BUTTON} bg-hong`} disabled={pending}>
          {pending ? "Đang lưu…" : "Chấm công ra"}
        </button>
      </form>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className={`${PANEL} space-y-5`}>
        <FormMessage state={state} onMan />
        <p>Bạn chưa có công việc nào đang hoạt động.</p>
        <Link href="/jobs" className={`${BUTTON} bg-com`}>
          Thêm công việc
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className={`${PANEL} space-y-4`}>
      <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto]">
        <label className="block min-w-0 space-y-2 font-medium">
          <span>Công việc</span>
          <select className="input py-3.5 sm:text-base" name="job_id" required defaultValue={jobs[0].id}>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.name}
              </option>
            ))}
          </select>
        </label>
        <button className={`${BUTTON} bg-com`} disabled={pending}>
          {pending ? "Đang lưu…" : "Chấm công vào"}
        </button>
      </div>
      <FormMessage state={state} onMan />
    </form>
  );
}

function Timer({ since, serverNow }: { since: number; serverNow: number }) {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    const offset = serverNow - Date.now();
    const id = setInterval(() => setNow(Date.now() + offset), 1000);
    return () => clearInterval(id);
  }, [serverNow]);
  return (
    <p role="timer" className="text-6xl leading-none font-semibold tracking-tight text-com tabular-nums sm:text-7xl">
      {formatClock(Math.max(0, Math.floor((now - since) / 1000)))}
    </p>
  );
}
