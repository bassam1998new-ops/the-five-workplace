import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { ContactPage } from "../../../components/site/product-pages/additional/ContactPage";

export const metadata = marketingMetadata(
  "Contact us | The Five Workplace",
  "Ask a question, talk about a bigger team or tell us what is not working. A person answers.",
);

export default function Page(): ReactElement {
  return <ContactPage />;
}
