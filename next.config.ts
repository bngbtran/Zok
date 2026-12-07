import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Nút của Next lúc chạy dev, để bên phải cho khỏi che cuối cột menu.
  devIndicators: { position: "bottom-right" },
  experimental: {
    // Giữ trang đã xem trong bộ nhớ trình duyệt 30 giây: chuyển qua lại giữa các tab là hiện ngay,
    // không phải chờ server. Mọi thao tác ghi đều gọi revalidatePath nên dữ liệu vẫn mới sau khi lưu.
    staleTimes: { dynamic: 30 },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
