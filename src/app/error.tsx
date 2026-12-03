"use client";

export default function ErrorPage() {
  return (
    <main className="mx-auto max-w-md space-y-4 px-4 py-32 text-center">
      <h1>Có lỗi xảy ra</h1>
      <p className="text-muted">Không tải được dữ liệu. Hãy thử lại sau ít phút.</p>
      <button className="btn-primary" onClick={() => window.location.reload()}>
        Tải lại trang
      </button>
    </main>
  );
}
