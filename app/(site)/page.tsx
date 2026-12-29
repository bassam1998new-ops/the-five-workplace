import type { ReactElement } from "react";
import { marketingMetadata } from "../../components/site/product-pages/metadata";
import { WorkplaceStructuredData } from "../../components/site/product-pages/structured-data";
import { IndexPage } from "../../components/site/product-pages/index/Page";

export const metadata = marketingMetadata("/");

export default function Page(): ReactElement {
  return (
    <>
      <WorkplaceStructuredData />
      <IndexPage />
    </>
  );
}
