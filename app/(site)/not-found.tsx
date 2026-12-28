import type { ReactElement } from "react";
import { SiteMain } from "../../components/site/frame";
import { NotFound } from "../../components/site/not-found";

export default function MarketingNotFound(): ReactElement {
  return (
    <SiteMain>
      <NotFound />
    </SiteMain>
  );
}
