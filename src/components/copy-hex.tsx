"use client";

import { useState } from "react";

export function CopyHex({ hex }: { hex: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="rounded font-medium tabular-nums underline decoration-1 underline-offset-4 hover:decoration-2"
      aria-label={`Sao chép mã màu ${hex}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(hex);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          // Trình duyệt chặn clipboard: mã màu vẫn hiện để chép tay.
        }
      }}
    >
      <span aria-live="polite">{copied ? "Đã chép" : hex}</span>
    </button>
  );
}
