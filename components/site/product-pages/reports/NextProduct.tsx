import type { ReactElement } from "react";
import { NextPage } from "../../next-page";

export function NextProduct(): ReactElement {
  return (
    <NextPage
      href="/apps"
      title="Phone apps"
      colour="#EFC4AE"
      line="The office in your pocket"
      picture={{ src: "/site/media/phone.webp", width: 1920, height: 1080 }}
    />
  );
}
