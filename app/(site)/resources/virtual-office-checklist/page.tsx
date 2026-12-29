import type { ReactElement } from "react";
import { marketingMetadata } from "../../../../components/site/product-pages/metadata";
import { GuidePage } from "../../../../components/site/resources/ResourcePages";
import { virtualOfficeGuide } from "../../../../components/site/resources/content";

export const metadata = marketingMetadata(virtualOfficeGuide.seoTitle, virtualOfficeGuide.description);

export default function Page(): ReactElement {
  return <GuidePage guide={virtualOfficeGuide} />;
}
