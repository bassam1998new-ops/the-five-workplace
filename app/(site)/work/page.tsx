import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { WorkPage } from "../../../components/site/product-pages/work/Page";

export const metadata = marketingMetadata("/work");

export default function Page(): ReactElement {
  return <WorkPage />;
}
