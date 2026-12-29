import type { ReactElement } from "react";
import { distributedTeams } from "../../../../components/site/solutions/content";
import { SolutionPage } from "../../../../components/site/solutions/SolutionPage";
import { marketingMetadata } from "../../../../components/site/product-pages/metadata";

export const metadata = marketingMetadata(distributedTeams.seoTitle, distributedTeams.description);

export default function Page(): ReactElement {
  return <SolutionPage solution={distributedTeams} />;
}
