import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { HelpPage } from "../../../components/site/product-pages/additional/HelpPage";
import { HelpGuideLinks } from "../../../components/site/help/HelpGuideLinks";

export const metadata = marketingMetadata("/help");

export default function Page(): ReactElement {
  return (
    <HelpPage>
      <HelpGuideLinks />
    </HelpPage>
  );
}
