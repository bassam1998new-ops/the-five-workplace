import type { ReactElement } from "react";
import { ProductPage } from "../ProductPage";
import { ChatHero } from "./ChatHero";
import { MessageExample } from "./MessageExample";
import { ReadAndHuddle } from "./ReadAndHuddle";
import { ChatFacts } from "./ChatFacts";
import { NextProduct } from "./NextProduct";

export function ChatPage(): ReactElement {
  return (
    <ProductPage lastCall="Bring your chats along">
      <ChatHero />
      <MessageExample />
      <ReadAndHuddle />
      <ChatFacts />
      <NextProduct />
    </ProductPage>
  );
}
