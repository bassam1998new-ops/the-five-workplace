import type { ReactElement } from "react";
import { marketingMetadata } from "../../../../components/site/product-pages/metadata";
import { GuidePage } from "../../../../components/site/resources/ResourcePages";
import { agentBriefGuide } from "../../../../components/site/resources/content";

export const metadata = marketingMetadata("/resources/ai-agent-task-brief");

export default function Page(): ReactElement {
  return <GuidePage guide={agentBriefGuide} />;
}
