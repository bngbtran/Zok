"use client";

import { Icon } from "./icon";

type Props = { open: boolean; onClose: () => void; title: string; children: React.ReactNode };

/** Hộp thoại dùng <dialog> của trình duyệt: có sẵn giữ focus và đóng bằng Esc. */
export function Modal({ open, onClose, title, children }: Props) {
  if (!open) return null;
  return (
    <dialog
      ref={(element) => {
        if (element && !element.open) element.showModal();
      }}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-3xl bg-surface text-ink"
    >
      <div className="space-y-5 p-6">
        <h2 className="pr-12 text-xl break-words">{title}</h2>
        {children}
      </div>
      <form method="dialog" className="absolute top-4 right-4">
        <button className="btn-icon" aria-label="Đóng">
          <Icon name="close" />
        </button>
      </form>
    </dialog>
  );
}
