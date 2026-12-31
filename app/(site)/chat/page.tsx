import type { ReactElement } from "react";
import { marketingMetadata } from "../../../components/site/product-pages/metadata";
import { ChatPage } from "../../../components/site/product-pages/chat/Page";

export const metadata = marketingMetadata("/chat");

export default function Page(): ReactElement {
  return <ChatPage />;
}
