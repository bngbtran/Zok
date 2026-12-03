type MarkProps = {
  className?: string;
  /** Bỏ ô nền, dùng khi đặt thẳng lên nền mận. */
  bare?: boolean;
};

/** Chữ Z: vạch trên là giờ vào, vạch dưới là giờ ra, nét chéo là thời gian ở giữa. */
export function LogoMark({ className = "size-8", bare }: MarkProps) {
  return (
    <svg
      viewBox={bare ? "10 10 28 28" : "0 0 48 48"}
      fill="none"
      strokeWidth={6.5}
      strokeLinecap="round"
      className={className}
      aria-hidden
    >
      {!bare && <rect width="48" height="48" rx="13" fill="#3B1437" />}
      <path d="M33.5 15 14.5 33" stroke="#FFFFFF" />
      <path d="M14.5 15h19" stroke="#C8DC6C" />
      <path d="M14.5 33h19" stroke="#F0562B" />
    </svg>
  );
}

/** Cỡ logo đi theo cỡ chữ (mặc định text-2xl). */
export function Logo({ className = "text-2xl", bare }: MarkProps) {
  return (
    <span className={`inline-flex items-center gap-[0.4em] font-display leading-none font-bold tracking-tight ${className}`}>
      <LogoMark bare={bare} className={bare ? "size-[1em]" : "size-[1.35em]"} />
      Zok
    </span>
  );
}
