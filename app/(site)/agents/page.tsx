import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { AgentsPage } from "../../../components/site/product-pages/agents/Page";

export const metadata = marketingMetadata("/agents");

export default function Page(): ReactElement {
  return <AgentsPage />;
}
