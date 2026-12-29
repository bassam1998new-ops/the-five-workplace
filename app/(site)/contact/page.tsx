import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { ContactPage } from "../../../components/site/product-pages/additional/ContactPage";

export const metadata = marketingMetadata("/contact");

export default function Page(): ReactElement {
  return <ContactPage />;
}
