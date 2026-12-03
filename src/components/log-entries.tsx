import { dayOf, formatDateTime, formatDayLong, formatMinutes, formatTime } from "@/lib/format";
import { OTHER_COLOR } from "@/lib/job-colors";
import type { EntryWithJob } from "@/lib/types";

type Props = { entries: EntryWithJob[]; colors: Record<string, string> };

/** Log xếp theo ngày vào. */
export function LogEntries({ entries, colors }: Props) {
  if (entries.length === 0) return <p className="text-sm text-muted">Chưa có log chấm công nào.</p>;
  const days: [string, EntryWithJob[]][] = [];
  for (const entry of entries) {
    const day = dayOf(entry.check_in);
    const last = days.at(-1);
    if (last?.[0] === day) last[1].push(entry);
    else days.push([day, [entry]]);
  }
  return (
    <div className="space-y-6">
      {days.map(([day, rows]) => (
        <section key={day}>
          <h3 className="pb-2 text-sm font-semibold text-muted">
            {formatDayLong(day)}, {day.slice(0, 4)}
          </h3>
          <ul className="divide-y divide-line border-t border-line">
            {rows.map((entry) => (
              <li
                key={entry.id}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-1 py-3.5 text-sm sm:grid-cols-[auto_minmax(0,1fr)_auto_8rem]"
              >
                <span className="size-3 rounded-full" style={{ background: colors[entry.job_id] ?? OTHER_COLOR }} />
                <span className="font-bold break-words">{entry.jobs.name}</span>
                <span className="text-muted tabular-nums max-sm:col-span-2 max-sm:col-start-2 max-sm:row-start-2">
                  {entry.check_out
                    ? `${formatTime(entry.check_in)} – ${(dayOf(entry.check_out) === day ? formatTime : formatDateTime)(entry.check_out)}`
                    : `Từ ${formatTime(entry.check_in)}`}
                </span>
                <span className="text-right font-bold whitespace-nowrap max-sm:col-start-3 max-sm:row-start-1">
                  {entry.total_minutes === null ? (
                    <span className="badge badge-on">Đang làm</span>
                  ) : (
                    formatMinutes(entry.total_minutes)
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
