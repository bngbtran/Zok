import type { DayTotal } from "./types";

/** Khoảng dài hơn một năm thì biểu đồ gộp theo tháng, vì cột theo ngày quá mảnh để đọc. */
export const chartUnit = (days: DayTotal[]) => (days.length > 366 ? "tháng" : "ngày");

/** Cộng các ngày thành từng tháng; day có dạng "YYYY-MM". */
export function byMonth(days: DayTotal[]): DayTotal[] {
  const months = new Map<string, number>();
  for (const { day, total_minutes } of days) {
    const month = day.slice(0, 7);
    months.set(month, (months.get(month) ?? 0) + total_minutes);
  }
  return [...months].map(([day, total_minutes]) => ({ day, total_minutes }));
}
