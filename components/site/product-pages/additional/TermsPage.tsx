import type { ReactElement } from "react";
import { LegalPage } from "./MarketingParts";
import { TERMS_SECTIONS } from "./editorial-content";
export function TermsPage(): ReactElement {
  return <LegalPage title="Terms" sections={TERMS_SECTIONS} />;
}
