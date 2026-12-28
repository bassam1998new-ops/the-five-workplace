import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { PricesPage } from "../../../components/site/product-pages/additional/PricesPage";

export const metadata = marketingMetadata(
  "Prices: one price for the whole company | The Five Workplace",
  "Start free. Team is $179 a month and Pro is $599 a month for the whole company, not for each person. Less if you pay yearly.",
);

export default function Page(): ReactElement {
  return <PricesPage />;
}
