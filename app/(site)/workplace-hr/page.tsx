import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { WorkplaceHRPage } from "../../../components/site/product-pages/workplace-hr/Page";

export const metadata = marketingMetadata(
  "The Five Workplace and The Five HR | One account, separate products",
  "Bring people together in Workplace and manage employment in The Five HR. One Five account, separate products, company access and billing.",
);

export default function Page(): ReactElement {
  return <WorkplaceHRPage />;
}
