import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { AboutPage } from "../../../components/site/product-pages/additional/AboutPage";

export const metadata = marketingMetadata("/about");

export default function Page(): ReactElement {
  return <AboutPage />;
}
