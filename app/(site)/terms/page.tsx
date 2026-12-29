import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { TermsPage } from "../../../components/site/product-pages/additional/TermsPage";

export const metadata = marketingMetadata("/terms");

export default function Page(): ReactElement {
  return <TermsPage />;
}
