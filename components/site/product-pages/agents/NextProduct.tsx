import type { ReactElement } from "react";
import { NextPage } from "../../next-page";

export function NextProduct(): ReactElement {
  return (
    <NextPage
      href="/reports"
      title="Reports"
      colour="#F3CF76"
      line="How the week went and what to do"
      picture={{ src: "/site/media/a-reports.webp", width: 1800, height: 1013 }}
    />
  );
}
