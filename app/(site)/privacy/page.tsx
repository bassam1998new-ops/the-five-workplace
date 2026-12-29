import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { PrivacyPage } from "../../../components/site/product-pages/additional/PrivacyPage";

export const metadata = marketingMetadata(
  "Privacy | The Five Workplace",
  "What The Five Workplace keeps, who sees it, how long it stays and how to have it deleted.",
);

export default function Page(): ReactElement {
  return <PrivacyPage />;
}
