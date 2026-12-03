import Link from "next/link";
import { Logo } from "./logo";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
      <aside className="flex flex-col justify-between gap-10 bg-man p-6 text-white lg:p-12">
        <Link href="/about" aria-label="Zok" className="flex self-start">
          <Logo bare />
        </Link>
        <p className="hidden max-w-md font-display text-5xl leading-tight font-bold tracking-tight text-balance lg:block">
          Làm bao lâu,
          <br />
          ghi đúng bấy nhiêu.
        </p>
        <nav className="hidden gap-5 text-sm text-man-soft lg:flex" aria-label="Về Zok">
          <Link href="/about" className="hover:text-white">
            Về chúng tôi
          </Link>
          <Link href="/brand" className="hover:text-white">
            Thương hiệu
          </Link>
        </nav>
      </aside>
      <main className="flex items-start justify-center px-4 py-10 lg:items-center">{children}</main>
    </div>
  );
}
