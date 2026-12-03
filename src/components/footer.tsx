import Link from "next/link";
import { Credit } from "./credit";
import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="mx-auto mt-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-4 px-4 pt-20 pb-10 text-sm font-semibold text-muted">
      <Logo className="text-xl text-ink" />
      <nav className="flex gap-5" aria-label="Về Zok">
        <Link href="/about" className="hover:text-ink">
          Về chúng tôi
        </Link>
        <Link href="/brand" className="hover:text-ink">
          Thương hiệu
        </Link>
      </nav>
      <Credit className="w-full border-t border-line pt-4" />
    </footer>
  );
}
