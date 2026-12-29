import type { ReactElement } from "react";
import { marketingMetadata } from "../../../../components/site/product-pages/metadata";
import { GuidePage } from "../../../../components/site/resources/ResourcePages";
import { agentBriefGuide } from "../../../../components/site/resources/content";

export const metadata = marketingMetadata(agentBriefGuide.seoTitle, agentBriefGuide.description);

export default function Page(): ReactElement {
  return <GuidePage guide={agentBriefGuide} />;
}
