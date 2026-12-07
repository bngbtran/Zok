import type { MetadataRoute } from "next";

/** Cho phép "Thêm vào Màn hình chính" mở Zok như một ứng dụng, có icon và màu riêng. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Zok – Chấm công theo giờ",
    short_name: "Zok",
    description: "Chấm công theo giờ cho nhiều công việc",
    start_url: "/",
    display: "standalone",
    background_color: "#0B4D3A",
    theme_color: "#0B4D3A",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
