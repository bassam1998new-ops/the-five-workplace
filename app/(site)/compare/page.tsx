import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { ComparePage } from "../../../components/site/product-pages/additional/ComparePage";

export const metadata = marketingMetadata(
  "The Five Workplace, Gather and SoWork compared",
  "Compare the prices of three virtual offices by company size, with the free plans and first paid plans side by side.",
);

export default function Page(): ReactElement {
  return <ComparePage />;
}
