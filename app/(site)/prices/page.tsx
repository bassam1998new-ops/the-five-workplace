import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { PricesPage } from "../../../components/site/product-pages/additional/PricesPage";

export const metadata = marketingMetadata("/prices");

export default function Page(): ReactElement {
  return <PricesPage />;
}
