import type { ReactElement, ReactNode } from "react";
import { SiteFrame } from "../../components/site/frame";

export default function MarketingLayout({ children }: { readonly children: ReactNode }): ReactElement {
  return <SiteFrame>{children}</SiteFrame>;
}
