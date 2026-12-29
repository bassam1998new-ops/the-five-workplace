import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { ResourcesPage } from "../../../components/site/resources/ResourcePages";

export const metadata = marketingMetadata(
  "Practical workplace guides | The Five Workplace",
  "Practical guides for planning a virtual office, handing over work and giving AI agents clear tasks.",
);

export default function Page(): ReactElement {
  return <ResourcesPage />;
}
