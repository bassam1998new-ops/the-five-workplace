import type { Metadata } from "next";

export function marketingMetadata(title: string, description: string): Metadata {
  return {
    metadataBase: new URL("https://workplace.thefive.space"),
    title,
    description,
    openGraph: {
      type: "website",
      siteName: "The Five Workplace",
      title,
      description,
      images: [{ url: "/site/media/share.jpg", width: 1200, height: 630 }],
    },
    twitter: { card: "summary_large_image", title, description, images: ["/site/media/share.jpg"] },
    robots: { index: false, follow: false },
  };
}
