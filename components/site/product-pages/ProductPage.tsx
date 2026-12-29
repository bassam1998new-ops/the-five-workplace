import type { ReactElement, ReactNode } from "react";
import { SiteMain } from "../frame";
import { LastCall } from "../last-call";
import "./product-content.css";

export function ProductPage({
  children,
  lastCall,
}: {
  readonly children: ReactNode;
  readonly lastCall: string;
}): ReactElement {
  return (
    <>
      <SiteMain className="site-product-content">{children}</SiteMain>
      <LastCall heading={lastCall} />
    </>
  );
}
