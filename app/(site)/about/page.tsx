import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { AboutPage } from "../../../components/site/product-pages/additional/AboutPage";

export const metadata = marketingMetadata(
  "About The Five",
  "The Five makes Workplace, HR and Finance as one set of products, so small companies need fewer tools.",
);

export default function Page(): ReactElement {
  return <AboutPage />;
}
