import Link from "next/link";
import { Credit } from "./credit";
import { Logo } from "./logo";
import { WeekArt } from "./week-art";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col gap-4 bg-surface p-4 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="flex flex-1 flex-col gap-8 lg:p-6">
        <Link href="/about" aria-label="Zok" className="flex self-start">
          <Logo />
        </Link>
        <main className="flex flex-1 items-start justify-center lg:items-center">{children}</main>
        <footer className="space-y-3">
          <nav className="flex gap-5 text-sm font-semibold text-muted" aria-label="Về Zok">
            <Link href="/about" className="hover:text-ink">
              Về chúng tôi
            </Link>
            <Link href="/brand" className="hover:text-ink">
              Thương hiệu
            </Link>
          </nav>
          <Credit />
        </footer>
      </div>
      <aside className="order-first flex flex-col gap-8 rounded-3xl bg-la p-4 text-white sm:p-6 lg:order-none lg:p-10">
        <p className="hidden text-5xl leading-[1.15] font-bold tracking-tight lg:block">
          Làm bao lâu,
          <br />
          ghi đúng bấy nhiêu.
        </p>
        <WeekArt className="h-40 lg:h-auto lg:flex-1" />
      </aside>
    </div>
  );
}
