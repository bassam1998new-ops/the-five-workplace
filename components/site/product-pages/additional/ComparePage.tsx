import type { ReactElement } from "react";
import { ProductPage } from "../ProductPage";
import { FactGrid, SectionHeading } from "../ProductParts";
import { COMPANY_SIZE_TABLE, COMPARISON_TABLE } from "./editorial-content";
import { MarketingTable } from "./MarketingParts";

export function ComparePage(): ReactElement {
  return (
    <ProductPage lastCall="Try it with your own team">
      <section className="w plain band compare-intro">
        <h1>Pay for the office, not for each chair</h1>
        <p className="lead mut">
          Other online offices charge for each person. Ours has one price for everyone, so hiring does not
          change the bill until the next plan.
        </p>
        <MarketingTable data={COMPANY_SIZE_TABLE} label="Company size comparison" boldFirst />
        <p className="mut table-note">
          All prices are for paying yearly. Gather is $12 and SoWork is $5.40 for each person.
        </p>
      </section>
      <section className="w table-section">
        <h2>Side by side</h2>
        <MarketingTable data={COMPARISON_TABLE} label="Side by side" />
        <p className="mut table-note">
          Gather and SoWork prices come from their own price pages, December 2026. They may have changed
          since.
        </p>
      </section>
      <section className="band w">
        <SectionHeading title="When another tool may fit better" />
        <FactGrid
          facts={[
            {
              title: "You are one or two people",
              text: "A chat app and a calendar may be all you need for now.",
            },
            {
              title: "You only want a place for events",
              text: "Our office is built for teams who come back every day.",
            },
            {
              title: "You need a deep document library",
              text: "We keep files and links next to the work. We are not a wiki.",
            },
          ]}
        />
      </section>
    </ProductPage>
  );
}
