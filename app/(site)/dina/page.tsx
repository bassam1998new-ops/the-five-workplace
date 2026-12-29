import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { DinaPage } from "../../../components/site/product-pages/dina/Page";

export const metadata = marketingMetadata(
  "Dina, the AI assistant for your team | The Five Workplace",
  "Dina writes meeting notes for participants, answers from the work you may access and prepares follow-up. Nothing is sent until a person approves.",
);

export default function Page(): ReactElement {
  return <DinaPage />;
}
