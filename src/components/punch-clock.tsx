"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { checkIn, checkOut } from "@/app/actions";
import { formatClock, formatDateTime } from "@/lib/format";
import type { EntryWithJob, FormState } from "@/lib/types";
import { FormMessage } from "./form-message";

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
      <form action={action} className="card space-y-4 text-center">
        <p className="text-sm text-muted">Đang làm</p>
        <p className="text-xl font-semibold break-words">{open.jobs.name}</p>
        <Timer key={open.id} since={Date.parse(open.check_in)} serverNow={serverNow} />
        <p className="text-sm text-muted">Vào lúc {formatDateTime(open.check_in)}</p>
        <FormMessage state={state} />
        <button className="btn-primary w-full py-3 text-base sm:w-64" disabled={pending}>
          {pending ? "Đang lưu…" : "Chấm công ra"}
        </button>
      </form>
    );
  }

  if (jobs.length === 0) {
    return (
      <div className="card space-y-4 text-center">
        <FormMessage state={state} />
        <p>Bạn chưa có công việc nào đang hoạt động.</p>
        <Link href="/jobs" className="btn-primary">
          Thêm công việc
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="card space-y-4">
      <label className="block space-y-1 text-sm font-medium">
        <span>Công việc</span>
        <select className="input" name="job_id" required defaultValue={jobs[0].id}>
          {jobs.map((job) => (
            <option key={job.id} value={job.id}>
              {job.name}
            </option>
          ))}
        </select>
      </label>
      <FormMessage state={state} />
      <button className="btn-primary w-full py-3 text-base" disabled={pending}>
        {pending ? "Đang lưu…" : "Chấm công vào"}
      </button>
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
    <p role="timer" className="text-5xl font-semibold tabular-nums">
      {formatClock(Math.max(0, Math.floor((now - since) / 1000)))}
    </p>
  );
}
