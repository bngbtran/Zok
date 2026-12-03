/** Chữ cái đầu của tên gọi (từ cuối trong họ tên tiếng Việt). */
export function Avatar({ name, className = "size-10 text-base" }: { name: string; className?: string }) {
  const initial = name.trim().split(/\s+/).at(-1)?.charAt(0).toUpperCase() ?? "";
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-nang font-bold text-dem ${className}`}
    >
      {initial}
    </span>
  );
}
