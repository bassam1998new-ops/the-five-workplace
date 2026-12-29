import type { ReactElement } from "react";
import { NextPage } from "../../next-page";

export function NextProduct(): ReactElement {
  return (
    <NextPage
      href="/agents"
      title="Agents"
      colour="#D3CDF0"
      line="Work that gets done overnight"
      picture={{ src: "/site/media/eve.webp", width: 2400, height: 1350 }}
    />
  );
}
