import Link from "next/link";
import { Footer } from "./footer";
import { Logo } from "./logo";

/** Khung cho các trang xem được khi chưa đăng nhập. */
export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <header className="mx-auto flex w-full max-w-6xl items-center gap-x-7 px-4 py-4 text-sm font-bold">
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
      </header>
      <main className="mx-auto w-full max-w-6xl px-4">{children}</main>
      <Footer />
    </div>
  );
}
