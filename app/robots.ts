import type { MetadataRoute } from "next";
import { indexableMarketingUrls, PRIVATE_SITE_PATHS, WORKPLACE_ORIGIN } from "../lib/wp/shared/site-routes";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: PRIVATE_SITE_PATHS.flatMap((path) => [`${path}$`, `${path}/`]),
    },
    ...(indexableMarketingUrls().length > 0
      ? { sitemap: new URL("/sitemap.xml", WORKPLACE_ORIGIN).href }
      : {}),
  };
}
