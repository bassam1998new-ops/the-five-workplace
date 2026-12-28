import type { ReactElement } from "react";
import { ProductPage } from "../ProductPage";
import { ReportsHero } from "./ReportsHero";
import { ReportIllustration } from "./ReportIllustration";
import { ReportFacts } from "./ReportFacts";
import { NextProduct } from "./NextProduct";

export function ReportsPage(): ReactElement {
  return (
    <ProductPage lastCall="See your first Monday report">
      <ReportsHero />
      <ReportIllustration />
      <ReportFacts />
      <NextProduct />
    </ProductPage>
  );
}
