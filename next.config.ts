import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  /**
   * Unoptimized images keep static export / Cloudflare Pages deployment
   * effortless while remaining fully compatible with Vercel.
   * To build a pure static export (e.g., for Cloudflare Pages static hosting),
   * uncomment `output: "export"` below.
   */
  // output: "export",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
