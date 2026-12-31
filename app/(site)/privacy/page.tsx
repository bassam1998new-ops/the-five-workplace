import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { PrivacyPage } from "../../../components/site/product-pages/additional/PrivacyPage";

export const metadata = marketingMetadata("/privacy");

export default function Page(): ReactElement {
  return <PrivacyPage />;
}
