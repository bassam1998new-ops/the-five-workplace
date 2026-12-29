import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { SecurityPage } from "../../../components/site/product-pages/additional/SecurityPage";

export const metadata = marketingMetadata(
  "Security, roles and access | The Five Workplace",
  "Decide who comes in, what they see and what they can change. Company roles, shared links, agent limits, sign-in and data export.",
);

export default function Page(): ReactElement {
  return <SecurityPage />;
}
