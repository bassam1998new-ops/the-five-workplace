import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { DinaPage } from "../../../components/site/product-pages/dina/Page";

export const metadata = marketingMetadata("/dina");

export default function Page(): ReactElement {
  return <DinaPage />;
}
