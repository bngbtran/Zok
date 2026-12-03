export const TIME_ZONE = "Asia/Ho_Chi_Minh";
const DAY_MS = 86_400_000;

const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE });
const dateTime = new Intl.DateTimeFormat("vi-VN", {
  timeZone: TIME_ZONE,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});
const dateOnly = new Intl.DateTimeFormat("vi-VN", {
  timeZone: TIME_ZONE,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));
export const formatDate = (iso: string) => dateOnly.format(new Date(iso));

/** 125 -> "2 giờ 5 phút" */
export function formatMinutes(total: number) {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return `${minutes} phút`;
  return minutes === 0 ? `${hours} giờ` : `${hours} giờ ${minutes} phút`;
}

/** 3725 -> "01:02:05" */
export function formatClock(seconds: number) {
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}

// Ngày dạng "YYYY-MM-DD" theo giờ Việt Nam.
export const today = () => dayKey.format(new Date());
export const addDays = (day: string, n: number) =>
  new Date(Date.parse(day) + n * DAY_MS).toISOString().slice(0, 10);
/** Thời điểm 00:00 giờ Việt Nam của ngày đó. */
export const startOfDay = (day: string) => `${day}T00:00:00+07:00`;
export const startOfMonth = (day: string) => `${day.slice(0, 8)}01`;
/** Thứ Hai của tuần chứa ngày đó. */
export const startOfWeek = (day: string) => addDays(day, -((new Date(day).getUTCDay() + 6) % 7));

const longDay = new Intl.DateTimeFormat("vi-VN", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
const timeOnly = new Intl.DateTimeFormat("vi-VN", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

/** Ngày "YYYY-MM-DD" theo giờ Việt Nam của một thời điểm. */
export const dayOf = (iso: string) => dayKey.format(new Date(iso));
/** "2026-12-03" -> "Thứ Năm, 3 tháng 12" */
export const formatDayLong = (day: string) => longDay.format(new Date(day));
export const formatTime = (iso: string) => timeOnly.format(new Date(iso));

/** Dạng ngắn cho nhãn biểu đồ: 125 -> "2g05", 45 -> "45p" */
export function formatMinutesShort(total: number) {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return `${minutes}p`;
  return minutes === 0 ? `${hours}g` : `${hours}g${String(minutes).padStart(2, "0")}`;
}
