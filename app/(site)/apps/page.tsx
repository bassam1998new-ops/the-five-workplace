import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { AppsPage } from "../../../components/site/product-pages/apps/Page";

export const metadata = marketingMetadata("/apps");

export default function Page(): ReactElement {
  return <AppsPage />;
}
