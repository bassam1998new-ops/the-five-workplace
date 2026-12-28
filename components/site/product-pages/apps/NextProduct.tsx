import type { ReactElement } from "react";
import { NextPage } from "../../next-page";

export function NextProduct(): ReactElement {
  return (
    <NextPage
      href="/security"
      title="Security"
      colour="#D3CDF0"
      line="You decide who sees what"
      picture={{ src: "/site/media/a-safe.webp", width: 1800, height: 1013 }}
    />
  );
}
