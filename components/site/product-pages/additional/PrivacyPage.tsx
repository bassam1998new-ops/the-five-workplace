import type { ReactElement } from "react";
import { LegalPage } from "./MarketingParts";
import { PRIVACY_SECTIONS } from "./editorial-content";
export function PrivacyPage(): ReactElement {
  return <LegalPage title="Privacy" sections={PRIVACY_SECTIONS} />;
}
