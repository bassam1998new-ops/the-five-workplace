import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { StartPage } from "../../../components/site/product-pages/additional/StartPage";

export const metadata = marketingMetadata(
  "Open your office free | The Five Workplace",
  "Set up your virtual office with a company name, a plan and the people you choose to invite.",
);

export default function Page(): ReactElement {
  return <StartPage />;
}
