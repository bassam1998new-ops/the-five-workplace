import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { ChatPage } from "../../../components/site/product-pages/chat/Page";

export const metadata = marketingMetadata(
  "Team chat that turns messages into tasks | The Five Workplace",
  "Make a task, a decision, a reminder or a call from any message. Team chat that lives in the same office as your projects.",
);

export default function Page(): ReactElement {
  return <ChatPage />;
}
