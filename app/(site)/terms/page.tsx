import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { TermsPage } from "../../../components/site/product-pages/additional/TermsPage";

export const metadata = marketingMetadata(
  "Terms | The Five Workplace",
  "The terms for using The Five Workplace: accounts, plans, credits and closing an office.",
);

export default function Page(): ReactElement {
  return <TermsPage />;
}
