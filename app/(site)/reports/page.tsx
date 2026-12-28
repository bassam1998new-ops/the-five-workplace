import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { ReportsPage } from "../../../components/site/product-pages/reports/Page";

export const metadata = marketingMetadata(
  "Team reports in plain words | The Five Workplace",
  "Read how the week went in plain sentences, ask a question and act on the answer on the same line.",
);

export default function Page(): ReactElement {
  return <ReportsPage />;
}
