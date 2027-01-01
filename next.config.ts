import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { PRIVATE_SITE_PATHS } from "./lib/wp/shared/site-routes";

const nextConfig: NextConfig = {
  output: "standalone",
  // Without a fixed root, Next.js guesses it from lockfiles in parent folders and nests the standalone output.
  outputFileTracingRoot: import.meta.dirname,
  turbopack: { root: import.meta.dirname },
  poweredByHeader: false,
  headers: () =>
    Promise.resolve(
      PRIVATE_SITE_PATHS.map((path) => ({
        source: `${path}/:path*`,
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      })),
    ),
};

export default createNextIntlPlugin("./lib/wp/shared/i18n/request.ts")(nextConfig);
