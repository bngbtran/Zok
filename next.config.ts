import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Nút của Next lúc chạy dev, để bên phải cho khỏi che cuối cột menu.
  devIndicators: { position: "bottom-right" },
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
