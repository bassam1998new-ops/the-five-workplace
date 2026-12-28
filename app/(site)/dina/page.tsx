import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { DinaPage } from "../../../components/site/product-pages/dina/Page";

export const metadata = marketingMetadata(
  "Dina, the AI assistant for your team | The Five Workplace",
  "Dina writes the meeting notes, answers questions about your company and prepares the follow-up. Nothing is sent until you say yes.",
);

export default function Page(): ReactElement {
  return <DinaPage />;
}
