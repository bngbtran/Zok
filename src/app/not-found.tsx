import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md space-y-4 p-10 text-center">
      <h1>Không tìm thấy trang</h1>
      <Link href="/" className="btn-primary">
        Về trang chấm công
      </Link>
    </main>
  );
}
