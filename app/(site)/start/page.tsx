import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { StartPage } from "../../../components/site/product-pages/additional/StartPage";

export const metadata = marketingMetadata("/start");

export default function Page(): ReactElement {
  return <StartPage />;
}
