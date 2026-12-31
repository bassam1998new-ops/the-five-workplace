import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { SecurityPage } from "../../../components/site/product-pages/additional/SecurityPage";

export const metadata = marketingMetadata("/security");

export default function Page(): ReactElement {
  return <SecurityPage />;
}
