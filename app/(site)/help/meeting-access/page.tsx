import type { ReactElement } from "react";
import { meetingAccessGuide } from "../../../../components/site/help/content";
import { marketingMetadata } from "../../../../components/site/product-pages/metadata";
import { GuidePage } from "../../../../components/site/resources/ResourcePages";

export const metadata = marketingMetadata(meetingAccessGuide.seoTitle, meetingAccessGuide.description);

export default function Page(): ReactElement {
  return <GuidePage guide={meetingAccessGuide} collection="help" />;
}
