import type { ReactElement } from "react";
import { supportTeams } from "../../../../components/site/solutions/content";
import { SolutionPage } from "../../../../components/site/solutions/SolutionPage";
import { marketingMetadata } from "../../../../components/site/product-pages/metadata";

export const metadata = marketingMetadata("/solutions/support-teams");

export default function Page(): ReactElement {
  return <SolutionPage solution={supportTeams} />;
}
