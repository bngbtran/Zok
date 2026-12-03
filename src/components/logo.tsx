type MarkProps = {
  className?: string;
  /** Bỏ ô nền, dùng khi đặt thẳng lên nền lá. */
  bare?: boolean;
};

/** Chữ Z: vạch trên là giờ vào, vạch dưới màu nắng là giờ ra. */
export function LogoMark({ className = "size-8", bare }: MarkProps) {
  return (
    <svg viewBox={bare ? "12 12 24 24.5" : "0 0 48 48"} className={className} aria-hidden>
      {!bare && <rect width="48" height="48" rx="14" fill="#0B4D3A" />}
      <path d="M13 12h22v7.5L23 29H13l12-9.5H13z" fill="#FFFFFF" />
      <rect x="13" y="29" width="22" height="7.5" fill="#FFCF5C" />
    </svg>
  );
}

/** Cỡ logo đi theo cỡ chữ (mặc định text-2xl). */
export function Logo({ className = "text-2xl", bare }: MarkProps) {
  return (
    <span className={`inline-flex items-center gap-[0.4em] leading-none font-extrabold tracking-tight ${className}`}>
      <LogoMark bare={bare} className={bare ? "size-[1em]" : "size-[1.4em]"} />
      Zok
    </span>
  );
}
