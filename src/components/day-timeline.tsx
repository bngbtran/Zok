"use client";

import { formatTime } from "@/lib/format";
import { useNow } from "@/lib/use-now";

const HOUR = 3_600_000;

type Props = {
  entries: { id: string; name: string; color: string; check_in: string; check_out: string | null }[];
  /** 00:00 hôm nay, tính bằng mili giây. */
  dayStart: number;
  serverNow: number;
};

/** Các lượt trong ngày đặt đúng vị trí trên trục giờ; tự nới trục khi làm sớm hoặc khuya. */
export function DayTimeline({ entries, dayStart, serverNow }: Props) {
  const now = useNow(serverNow, 30_000);
  const hour = (time: number) => Math.min(24, Math.max(0, (time - dayStart) / HOUR));
  const spans = entries.map((entry) => ({
    ...entry,
    start: hour(Date.parse(entry.check_in)),
    end: hour(entry.check_out ? Date.parse(entry.check_out) : now),
  }));
  const current = hour(now);
  const from = Math.floor(Math.min(8, current, ...spans.map((span) => span.start)) / 2) * 2;
  const to = Math.ceil(Math.max(18, current, ...spans.map((span) => span.end)) / 2) * 2;
  const at = (value: number) => `${((value - from) / (to - from)) * 100}%`;
  const ticks = Array.from({ length: (to - from) / 2 + 1 }, (_, i) => from + i * 2);

  return (
    <div
      role="img"
      aria-label={
        spans.length === 0
          ? "Hôm nay chưa có lượt chấm công nào"
          : spans
              .map((s) => `${s.name}: ${formatTime(s.check_in)} đến ${s.check_out ? formatTime(s.check_out) : "bây giờ"}`)
              .join("; ")
      }
      className="px-3"
    >
      <div className="relative h-16">
        <div className="absolute inset-y-0 -inset-x-3 rounded-2xl bg-tint" />
        {ticks.map((tick) => (
          <span key={tick} className="absolute inset-y-0 w-px bg-line" style={{ left: at(tick) }} />
        ))}
        {spans.map((span) => (
          <span
            key={span.id}
            title={`${span.name}: ${formatTime(span.check_in)} – ${span.check_out ? formatTime(span.check_out) : "đang làm"}`}
            className="absolute inset-y-2 min-w-1.5 rounded-lg ring-2 ring-tint"
            style={{ left: at(span.start), width: `${((span.end - span.start) / (to - from)) * 100}%`, background: span.color }}
          />
        ))}
        <span className="absolute -inset-y-1 w-0.5 -translate-x-1/2 rounded-full bg-ink" style={{ left: at(current) }} />
      </div>
      <div className="relative mt-2 h-5 text-xs font-semibold text-muted tabular-nums">
        {ticks.map((tick, i) => (
          <span
            key={tick}
            className={`absolute -translate-x-1/2 ${i % 2 === 1 ? "max-sm:hidden" : ""}`}
            style={{ left: at(tick) }}
          >
            {tick}:00
          </span>
        ))}
      </div>
    </div>
  );
}
