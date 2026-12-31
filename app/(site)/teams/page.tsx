import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { TeamsPage } from "../../../components/site/product-pages/additional/TeamsPage";

export const metadata = marketingMetadata("/teams");

export default function Page(): ReactElement {
  return <TeamsPage />;
}
