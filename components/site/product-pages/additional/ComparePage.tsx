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
          Some virtual offices charge for each person. Workplace plans are priced for the company, up to each
          plan’s people limit.
        </p>
        <MarketingTable data={COMPANY_SIZE_TABLE} label="Company size comparison" boldFirst />
        <p className="mut table-note">
          Illustrative monthly equivalents using published annual-billing rates:{" "}
          <a href="https://www.gather.town/pricing">Gather Essential</a> $12 and{" "}
          <a href="https://www.sowork.com/pricing">SoWork Basic</a> $5.40 per member. Larger companies may
          require custom or Enterprise quotes. These examples are not supplier quotes.
        </p>
      </section>
      <section className="w table-section">
        <h2>Side by side</h2>
        <MarketingTable data={COMPARISON_TABLE} label="Side by side" />
        <p className="mut table-note">
          Gather and SoWork prices come from their published price pages, December 2026. They may have changed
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
