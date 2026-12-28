import type { Metadata } from "next";
import type { ReactElement } from "react";
import { SiteFrame, SiteMain } from "../components/site/frame";
import { NotFound } from "../components/site/not-found";

export const metadata: Metadata = {
  title: "Page not found | The Five Workplace",
  description: "This page has moved or never existed.",
  robots: { index: false, follow: false },
};

export default function NotFoundPage(): ReactElement {
  return (
    <SiteFrame>
      <SiteMain>
        <NotFound />
      </SiteMain>
    </SiteFrame>
  );
}
