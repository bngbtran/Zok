export function Credit({ className = "" }: { className?: string }) {
  return (
    <p className={`text-xs font-medium text-muted ${className}`}>
      Tạo bởi:{" "}
      <a
        href="mailto:tranbnb.2004@gmail.com"
        className="font-bold whitespace-nowrap text-ink underline-offset-4 hover:underline"
      >
        Bùi Ngọc Bảo Trân
      </a>
    </p>
  );
}
