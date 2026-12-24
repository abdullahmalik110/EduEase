import path from "node:path";
import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  // The camera library posts usage statistics to Google. A student's browser may talk only to this app.
  headers: async () => [{ source: "/:path*", headers: [{ key: "Content-Security-Policy", value: "connect-src 'self' blob: data:" }] }],
  turbopack: { root: path.resolve(import.meta.dirname) },
};

export default config;
