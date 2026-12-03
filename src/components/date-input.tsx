"use client";

import { useState } from "react";
import { Icon } from "./icon";

const toText = (iso: string) => iso.split("-").reverse().join("/");

/** Nhận "3/12/2026", "03-12-2026" hoặc "03122026"; trả về "2026-12-03", hoặc "" nếu ngày không hợp lệ. */
function toIso(text: string) {
  const match = /^(\d{1,2})[/.\- ](\d{1,2})[/.\- ](20\d{2})$|^(\d{2})(\d{2})(20\d{2})$/.exec(text.trim());
  if (!match) return "";
  const [day, month, year] = match[1] ? match.slice(1, 4) : match.slice(4, 7);
  const iso = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  const time = Date.parse(iso);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(iso) ? iso : "";
}

/**
 * Ô ngày luôn hiện DD/MM/YYYY. Ô type="date" của trình duyệt hiện theo ngôn ngữ của máy,
 * nên ở đây nó chỉ nằm trong suốt trên biểu tượng để mở lịch và gửi giá trị YYYY-MM-DD.
 */
export function DateInput({ name, label, defaultValue }: { name: string; label: string; defaultValue: string }) {
  const [text, setText] = useState(toText(defaultValue));
  const iso = toIso(text);
  return (
    <div className="field min-w-0">
      <label htmlFor={`date-${name}`} className="block text-muted">
        {label}
      </label>
      <div className="relative sm:w-42 lg:w-40">
        <input
          id={`date-${name}`}
          className="input pr-11 sm:tabular-nums max-sm:pr-8 max-sm:pl-2.5 max-sm:tracking-tight"
          inputMode="numeric"
          autoComplete="off"
          placeholder="DD/MM/YYYY"
          required
          value={text}
          onChange={(event) => setText(event.target.value)}
          onBlur={() => iso && setText(toText(iso))}
          ref={(input) => {
            input?.setCustomValidity(text && !iso ? "Nhập ngày theo dạng DD/MM/YYYY, ví dụ 03/12/2026." : "");
          }}
        />
        <div className="absolute inset-y-0 right-0 w-11 max-sm:w-9 overflow-hidden rounded-r-xl text-muted hover:text-ink">
          <Icon name="calendar" className="absolute inset-0 m-auto size-5" />
          <input
            type="date"
            name={name}
            className="date-picker"
            tabIndex={-1}
            aria-hidden
            value={iso}
            onChange={(event) => setText(toText(event.target.value))}
          />
        </div>
      </div>
    </div>
  );
}
