import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { ReportsPage } from "../../../components/site/product-pages/reports/Page";

export const metadata = marketingMetadata("/reports");

export default function Page(): ReactElement {
  return <ReportsPage />;
}
