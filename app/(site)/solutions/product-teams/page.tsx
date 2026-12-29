import type { ReactElement } from "react";
import { productTeams } from "../../../../components/site/solutions/content";
import { SolutionPage } from "../../../../components/site/solutions/SolutionPage";
import { marketingMetadata } from "../../../../components/site/product-pages/metadata";

export const metadata = marketingMetadata(productTeams.seoTitle, productTeams.description);

export default function Page(): ReactElement {
  return <SolutionPage solution={productTeams} />;
}
