import { formatMinutes, formatMinutesShort } from "@/lib/format";
import type { DayTotal } from "@/lib/types";

const NAMES = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

/** Bảy cột từ thứ Hai đến Chủ nhật; hôm nay tô đậm. */
export function WeekBars({ days, today }: { days: DayTotal[]; today: string }) {
  const max = Math.max(1, ...days.map((day) => day.total_minutes));
  return (
    <ul className="grid min-h-40 flex-1 grid-cols-7 gap-1.5">
      {days.map((day, i) => {
        const isToday = day.day === today;
        return (
          <li key={day.day} title={formatMinutes(day.total_minutes)} className="flex flex-col items-center gap-1.5">
            <div className="flex w-full flex-1 flex-col items-center justify-end gap-1">
              {day.total_minutes > 0 && (
                <span className="text-xs font-bold tabular-nums">{formatMinutesShort(day.total_minutes)}</span>
              )}
              <span
                className={`w-full rounded-lg ${isToday ? "bg-accent" : day.total_minutes > 0 ? "bg-axis" : "bg-tint"}`}
                style={{ height: `max(0.5rem, ${(day.total_minutes / max) * 80}%)` }}
              />
            </div>
            <span className={`text-xs font-bold ${isToday ? "text-link" : "text-muted"}`}>{NAMES[i]}</span>
          </li>
        );
      })}
    </ul>
  );
}
