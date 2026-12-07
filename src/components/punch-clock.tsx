"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useActionState, useOptimistic, useState } from "react";
import { checkIn, checkOut } from "@/app/actions";
import { dayOf, formatDate, formatMinutes } from "@/lib/format";
import type { EntryWithJob, FormState, Range } from "@/lib/types";
import { useNow } from "@/lib/use-now";
import { FormMessage } from "./form-message";

// Đang nghỉ: nền bạc hà, nút lá. Đang làm: cả khối chuyển sang lá, nút ra màu nắng.
const PANEL =
  "flex min-h-96 min-w-0 flex-col items-center justify-center gap-8 rounded-3xl p-6 text-center sm:p-10 lg:min-h-[calc(100dvh-13.5rem)]";
const BUTTON =
  "inline-flex h-16 w-full max-w-sm items-center justify-center rounded-2xl px-8 text-lg font-bold transition-opacity hover:opacity-90 disabled:opacity-60";

type Props = {
  open: EntryWithJob | null;
  jobs: { id: string; name: string }[];
  /** Việc chọn sẵn: theo URL, không có thì là việc làm gần nhất. */
  defaultJob: string | null;
  range: Range;
  /** Số phút của các lượt đã xong trong khoảng ngày, theo từng công việc. */
  minutes: Record<string, number>;
  serverNow: number;
};

export function PunchClock({ open: savedOpen, jobs, defaultJob, range, minutes, serverNow }: Props) {
  const router = useRouter();
  const [picked, setPicked] = useState<string | null>(null);
  // Đổi giao diện ngay khi bấm, không chờ server. Nếu lưu lỗi, React tự trả về trạng thái cũ và hiện thông báo.
  const [open, setOpen] = useOptimistic(savedOpen);
  const [state, action, pending] = useActionState((prev: FormState, form: FormData) => {
    const jobId = form.get("job_id");
    if (jobId === null) {
      setOpen(null);
      return checkOut();
    }
    const job = jobs.find((item) => item.id === jobId);
    if (job) {
      setOpen({
        id: "optimistic",
        job_id: job.id,
        check_in: new Date().toISOString(),
        check_out: null,
        total_minutes: null,
        jobs: { name: job.name },
      });
    }
    return checkIn(prev, form);
  }, {});

  if (open) {
    return (
      // key khác nhau để hai form không dùng chung phần tử: React reset form ra xong sẽ làm ô chọn bên dưới nhảy việc.
      <form key="out" action={action} className={`${PANEL} bg-la text-white`}>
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

  const selected = jobs.some((job) => job.id === picked) ? picked! : (defaultJob ?? jobs[0].id);
  // Đưa công việc lên URL để "Từ trước đến nay" lấy đúng ngày đầu tiên của công việc đó.
  const pick = (id: string) => {
    setPicked(id);
    const query = new URLSearchParams(window.location.search);
    query.set("job", id);
    // Chỉ "Từ trước đến nay" cần server tính lại ngày bắt đầu theo công việc. Các khoảng khác đã có sẵn số liệu
    // của mọi công việc, nên chỉ đổi URL tại chỗ để không phải tải lại trang.
    if (range.all) router.replace(`/?${query}`, { scroll: false });
    else window.history.replaceState(null, "", `/?${query}`);
  };
  return (
    // Dùng onSubmit vì với action={}, React đưa ô chọn về mặc định sau khi gửi form.
    <form
      key="in"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => action(form));
      }}
      className={`${PANEL} bg-bacha text-dem`}
    >
      <Total label={rangeLabel(range)} minutes={minutes[selected] ?? 0} />
      <div className="w-full max-w-sm space-y-4">
        <select
          name="job_id"
          aria-label="Công việc"
          className="input h-14 text-left text-base leading-[3.375rem] font-bold"
          value={selected}
          onChange={(event) => pick(event.target.value)}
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
    </form>
  );
}

const rangeLabel = ({ from, to }: Range) =>
  from === to ? `Tổng ngày ${formatDate(from)}` : `Tổng từ ${formatDate(from)} đến ${formatDate(to)}`;

function Total({ label, minutes }: { label: string; minutes: number }) {
  return (
    <div className="space-y-1">
      <p className="text-sm font-semibold opacity-80">{label}</p>
      <p className="text-[clamp(1.75rem,9vw,2.25rem)] leading-tight font-bold tracking-tight sm:text-5xl">{formatMinutes(minutes)}</p>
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
