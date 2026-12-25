import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Without a fixed root, Next.js guesses it from lockfiles in parent folders and nests the standalone output.
  outputFileTracingRoot: import.meta.dirname,
  turbopack: { root: import.meta.dirname },
  poweredByHeader: false,
};

export default nextConfig;
