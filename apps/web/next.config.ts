import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  turbopack: {
    // Next.js is hoisted to the monorepo root in npm workspaces.
    root: path.resolve(__dirname, "../.."),
  },
};

export default nextConfig;
