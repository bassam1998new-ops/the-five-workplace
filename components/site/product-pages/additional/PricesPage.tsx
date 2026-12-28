import type { ReactElement } from "react";
import { ProductPage } from "../ProductPage";
import { FAQData, MarketingTable, Questions } from "./MarketingParts";
import { PlanCards } from "./PlanCards";
import { PLAN_QUESTIONS, PLAN_TABLE } from "./plan-content";

export function PricesPage(): ReactElement {
  return (
    <ProductPage lastCall="Start free">
      <section className="w plain band pricing-intro">
        <h1>One price for the whole company</h1>
        <p className="lead mut">Hire someone and the price stays the same until you reach the next plan.</p>
        <PlanCards />
      </section>
      <section className="w table-section">
        <h2>What changes between plans</h2>
        <MarketingTable data={PLAN_TABLE} label="What changes between plans" wide />
      </section>
      <section className="band w faq prices-faq">
        <h2>About paying</h2>
        <div>
          <Questions questions={PLAN_QUESTIONS} firstOpen />
        </div>
        <FAQData questions={PLAN_QUESTIONS} />
      </section>
    </ProductPage>
  );
}
