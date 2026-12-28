import type { ReactElement } from "react";
import { NextPage } from "../../next-page";

export function NextProduct(): ReactElement {
  return (
    <NextPage
      href="/work"
      title="Work"
      colour="#EFC4AE"
      line="Projects, calendar and time"
      picture={{ src: "/site/media/a-work.webp", width: 1800, height: 1013 }}
    />
  );
}
