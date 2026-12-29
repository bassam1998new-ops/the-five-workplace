import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { WorkplaceHRPage } from "../../../components/site/product-pages/workplace-hr/Page";

export const metadata = marketingMetadata("/workplace-hr");

export default function Page(): ReactElement {
  return <WorkplaceHRPage />;
}
