import type { ReactElement } from "react";
import { NextPage } from "../../next-page";

export function NextProduct(): ReactElement {
  return (
    <NextPage
      href="/chat"
      title="Chat"
      colour="#CBE9D3"
      line="Messages that turn into work"
      picture={{ src: "/site/media/a-chat.webp", width: 1800, height: 1013 }}
    />
  );
}
