import { Playfair_Display } from "next/font/google";

const signature = Playfair_Display({ subsets: ["latin", "vietnamese"], style: "italic", weight: "700" });

export function Credit({ className = "" }: { className?: string }) {
  return (
    <p className={`text-xs font-medium text-muted ${className}`}>
      Tạo bởi: <span className={`${signature.className} whitespace-nowrap text-ink`}>Bùi Ngọc Bảo Trân</span>
    </p>
  );
}
