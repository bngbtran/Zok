"use client";

import { useEffect, useState } from "react";

const INTERVAL = 30_000;

/**
 * Giờ hiện tại theo server, để không lệch khi máy người dùng sai giờ.
 * Cập nhật mỗi 30 giây và dừng hẳn khi trang bị ẩn, cho đỡ tốn pin.
 */
export function useNow(serverNow: number) {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    const offset = serverNow - Date.now();
    let id: ReturnType<typeof setInterval> | undefined;
    const update = () => setNow(Date.now() + offset);
    const sync = () => {
      clearInterval(id);
      if (document.hidden) return;
      update();
      id = setInterval(update, INTERVAL);
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [serverNow]);
  return now;
}
