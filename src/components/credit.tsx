type Props = {
  className?: string;
  /** Dùng trên nền lá. */
  onGreen?: boolean;
};

export function Credit({ className = "", onGreen }: Props) {
  return (
    <p className={`text-xs font-medium ${onGreen ? "text-bacha" : "text-muted"} ${className}`}>
      Tạo bởi:{" "}
      <a
        href="mailto:tranbnb.2004@gmail.com"
        className={`font-bold whitespace-nowrap underline-offset-4 hover:underline ${onGreen ? "text-white focus-visible:outline-white" : "text-ink"}`}
      >
        Bùi Ngọc Bảo Trân
      </a>
    </p>
  );
}
