import type { ReactElement } from "react";
import { marketingMetadata } from "../../../../components/site/product-pages/metadata";
import { GuidePage } from "../../../../components/site/resources/ResourcePages";
import { handoverGuide } from "../../../../components/site/resources/content";

export const metadata = marketingMetadata(handoverGuide.seoTitle, handoverGuide.description);

export default function Page(): ReactElement {
  return <GuidePage guide={handoverGuide} />;
}
