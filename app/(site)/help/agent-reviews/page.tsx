import type { ReactElement } from "react";
import { agentReviewsGuide } from "../../../../components/site/help/content";
import { marketingMetadata } from "../../../../components/site/product-pages/metadata";
import { GuidePage } from "../../../../components/site/resources/ResourcePages";

export const metadata = marketingMetadata(agentReviewsGuide.seoTitle, agentReviewsGuide.description);

export default function Page(): ReactElement {
  return <GuidePage guide={agentReviewsGuide} collection="help" />;
}
