import Link from "next/link";

export function Footer() {
  return (
    <footer className="mx-auto mt-auto flex w-full max-w-5xl flex-wrap justify-between gap-x-6 gap-y-2 px-4 py-8 text-sm text-muted">
      <p>Zok, chấm công theo giờ</p>
      <nav className="flex gap-5" aria-label="Về Zok">
        <Link href="/about" className="hover:text-ink">
          Về chúng tôi
        </Link>
        <Link href="/brand" className="hover:text-ink">
          Thương hiệu
        </Link>
      </nav>
    </footer>
  );
}
