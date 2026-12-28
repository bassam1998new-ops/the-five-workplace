import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { StartPage } from "../../../components/site/product-pages/additional/StartPage";

export const metadata = marketingMetadata(
  "Open your office free | The Five Workplace",
  "Open a virtual office for your company in three steps: a name, a code and your team.",
);

export default function Page(): ReactElement {
  return <StartPage />;
}
