import { addDays, today } from "./format";
import type { Range } from "./types";

type Params = Record<string, string | string[] | undefined>;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export const isUuid = (value: string) => UUID.test(value);

const str = (value: Params[string]) => (typeof value === "string" ? value : "");

function dayParam(value: Params[string]) {
  const day = str(value);
  if (!/^20\d{2}-\d{2}-\d{2}$/.test(day)) return null;
  const time = Date.parse(day);
  // Loại ngày không tồn tại như 2026-02-31.
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(day) ? day : null;
}

/** Đọc khoảng ngày từ URL; mặc định 30 ngày gần nhất, tối đa 10 năm. */
export function parseRange(params: Params): Range {
  const to = dayParam(params.to) ?? today();
  let from = dayParam(params.from) ?? addDays(to, -29);
  if (from > to) from = to;
  const earliest = addDays(to, -3652);
  if (from < earliest) from = earliest;
  return { from, to };
}

export const isAllTime = (params: Params) => params.range === "all";

/** Phần khoảng ngày của URL, ngược lại với cách đọc ở trên. */
export const rangeQuery = ({ from, to, all }: Range): Record<string, string> => (all ? { range: "all" } : { from, to });

export function parseJob(params: Params) {
  const job = str(params.job);
  return isUuid(job) ? job : null;
}

export function parsePage(params: Params) {
  const page = Number(str(params.page));
  return Number.isInteger(page) && page > 0 && page < 100_000 ? page : 1;
}
