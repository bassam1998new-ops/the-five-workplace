import type { Metadata } from "next";
import { marketingRoute, WORKPLACE_ORIGIN, type MarketingPath } from "../../../lib/wp/shared/site-routes";

export function marketingMetadata(path: MarketingPath): Metadata {
  const { title, description, canonical, robots } = marketingRoute(path);
  return {
    metadataBase: new URL(WORKPLACE_ORIGIN),
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      siteName: "The Five Workplace",
      title,
      description,
      url: canonical,
      images: [{ url: "/site/media/share.jpg", width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/site/media/share.jpg"] },
    robots,
  };
}
