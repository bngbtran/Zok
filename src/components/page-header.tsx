type Props = { title: string; children?: React.ReactNode };

/** Tiêu đề trang, bên phải là nút hành động nếu có. */
export function PageHeader({ title, children }: Props) {
  return (
    <header className="flex min-h-11 flex-wrap items-center justify-between gap-3">
      <h1 className="min-w-0 break-words">{title}</h1>
      {children}
    </header>
  );
}
