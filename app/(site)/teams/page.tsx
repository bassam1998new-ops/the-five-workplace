import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { TeamsPage } from "../../../components/site/product-pages/additional/TeamsPage";

export const metadata = marketingMetadata(
  "Virtual office for agencies, product and support teams | The Five Workplace",
  "How agencies, product teams, support teams and companies in several cities set up their office in The Five Workplace.",
);

export default function Page(): ReactElement {
  return <TeamsPage />;
}
