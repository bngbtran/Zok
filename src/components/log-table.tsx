import { formatDateTime, formatMinutes } from "@/lib/format";
import type { EntryWithJob } from "@/lib/types";

export function LogTable({ entries }: { entries: EntryWithJob[] }) {
  if (entries.length === 0) return <p className="py-4 text-sm text-muted">Chưa có log chấm công nào.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="table">
        <thead>
          <tr>
            <th>Công việc</th>
            <th>Vào</th>
            <th>Ra</th>
            <th className="num">Tổng</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.id}>
              <td className="min-w-32 font-medium break-words">{entry.jobs.name}</td>
              <td className="whitespace-nowrap tabular-nums">{formatDateTime(entry.check_in)}</td>
              <td className="whitespace-nowrap tabular-nums">
                {entry.check_out ? formatDateTime(entry.check_out) : "Đang làm"}
              </td>
              <td className="num">{entry.total_minutes === null ? "–" : formatMinutes(entry.total_minutes)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
