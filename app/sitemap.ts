import type { MetadataRoute } from "next";
import { indexableMarketingUrls } from "../lib/wp/shared/site-routes";

export default function sitemap(): MetadataRoute.Sitemap {
  return indexableMarketingUrls().map((url) => ({ url }));
}
