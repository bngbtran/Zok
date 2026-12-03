"use client";

import { useEffect, useState } from "react";

/** Giờ hiện tại theo server, để không lệch khi máy người dùng sai giờ. */
export function useNow(serverNow: number, interval: number) {
  const [now, setNow] = useState(serverNow);
  useEffect(() => {
    const offset = serverNow - Date.now();
    const id = setInterval(() => setNow(Date.now() + offset), interval);
    return () => clearInterval(id);
  }, [serverNow, interval]);
  return now;
}
