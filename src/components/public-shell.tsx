import Link from "next/link";
import { Footer } from "./footer";
import { Logo } from "./logo";

/** Khung cho các trang xem được khi chưa đăng nhập. */
export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl items-center gap-x-5 px-4 py-3 text-sm font-medium">
          <Link href="/about" aria-label="Zok" className="mr-auto flex">
            <Logo />
          </Link>
          <Link href="/about" className="hidden text-muted hover:text-ink sm:block">
            Về chúng tôi
          </Link>
          <Link href="/brand" className="hidden text-muted hover:text-ink sm:block">
            Thương hiệu
          </Link>
          <Link href="/" className="btn-primary">
            Vào ứng dụng
          </Link>
        </div>
      </header>
      <main>{children}</main>
      <Footer />
    </div>
  );
}
