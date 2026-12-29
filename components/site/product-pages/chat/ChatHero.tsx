import type { ReactElement } from "react";
import { ProductFilmHero } from "../ProductParts";

export function ChatHero(): ReactElement {
  return (
    <ProductFilmHero
      title="Messages that turn into work"
      lead="A good chat ends with something done. Make the task, save the decision or start the call from the message itself."
      action="Set up your channels"
      colour="#CBE9D3"
      film="chat"
    />
  );
}
