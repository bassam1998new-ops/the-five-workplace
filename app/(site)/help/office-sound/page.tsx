import type { ReactElement } from "react";
import { officeSoundGuide } from "../../../../components/site/help/content";
import { marketingMetadata } from "../../../../components/site/product-pages/metadata";
import { GuidePage } from "../../../../components/site/resources/ResourcePages";

export const metadata = marketingMetadata(officeSoundGuide.seoTitle, officeSoundGuide.description);

export default function Page(): ReactElement {
  return <GuidePage guide={officeSoundGuide} collection="help" />;
}
