import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { HelpPage } from "../../../components/site/product-pages/additional/HelpPage";
import { HelpGuideLinks } from "../../../components/site/help/HelpGuideLinks";

export const metadata = marketingMetadata(
  "Help and answers | The Five Workplace",
  "Answers about getting started, the office and calls, Dina and AI agents, and paying for The Five Workplace.",
);

export default function Page(): ReactElement {
  return (
    <HelpPage>
      <HelpGuideLinks />
    </HelpPage>
  );
}
