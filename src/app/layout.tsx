import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin", "vietnamese"] });

export const metadata: Metadata = {
  title: { default: "Zok – Chấm công theo giờ", template: "%s – Zok" },
  description: "Chấm công theo giờ cho nhiều công việc",
  // Tên hiện dưới icon khi thêm vào Màn hình chính trên iPhone.
  appleWebApp: { title: "Zok", capable: true, statusBarStyle: "default" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${manrope.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
