import type { ReactElement } from "react";
import { NextPage } from "../../next-page";

export function NextProduct(): ReactElement {
  return (
    <NextPage
      href="/dina"
      title="Dina"
      colour="#B3CEE2"
      line="Notes and follow-up"
      picture={{ src: "/site/media/dina.webp", width: 1920, height: 1080 }}
    />
  );
}
