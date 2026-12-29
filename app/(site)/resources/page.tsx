import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { ResourcesPage } from "../../../components/site/resources/ResourcePages";

export const metadata = marketingMetadata("/resources");

export default function Page(): ReactElement {
  return <ResourcesPage />;
}
