import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Hide the Next.js development badge so `npm run dev` shows the screens as designed.
  devIndicators: false,
  // This folder is the project root, even if a package-lock.json sits higher up (e.g. in your home folder).
  turbopack: { root: path.resolve(__dirname) },
  outputFileTracingRoot: path.resolve(__dirname),
};

export default nextConfig;
