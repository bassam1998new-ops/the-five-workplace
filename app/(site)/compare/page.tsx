import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { ComparePage } from "../../../components/site/product-pages/additional/ComparePage";

export const metadata = marketingMetadata("/compare");

export default function Page(): ReactElement {
  return <ComparePage />;
}
