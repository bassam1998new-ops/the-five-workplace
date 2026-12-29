import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { OfficePage } from "../../../components/site/product-pages/office/Page";

export const metadata = marketingMetadata("/office");

export default function Page(): ReactElement {
  return <OfficePage />;
}
