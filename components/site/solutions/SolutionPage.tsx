import Link from "next/link";
import type { ReactElement } from "react";
import { MarketingSurface, PictureHero } from "../product-pages/additional/MarketingParts";
import { FactGrid, SectionHeading, SplitFeature } from "../product-pages/ProductParts";
import { NextPage } from "../next-page";
import styles from "../resources/resources.module.css";
import type { TeamSolution } from "./content";

export function SolutionPage({ solution }: { readonly solution: TeamSolution }): ReactElement {
  return (
    <MarketingSurface>
      <div dir="ltr">
        <PictureHero
          title={solution.title}
          lead={solution.lead}
          colour={solution.colour}
          picture={solution.picture}
          action={{ label: "Explore all teams", href: "/teams" }}
        />
      </div>
      <section className="w band" aria-label="A fictional working day" dir="ltr">
        <SectionHeading
          title="A fictional working day"
          lead="These example scenes explain the planned Workplace experience, not a live workspace or customer story."
        />
        {solution.stages.map((stage, index) => (
          <SplitFeature key={stage.title} {...stage} flipped={index % 2 === 1} />
        ))}
      </section>
      <section className="w band" dir="ltr">
        <SectionHeading title="What matters at the end of the day" />
        <FactGrid facts={solution.facts} />
      </section>
      <nav
        className={["w band", styles["related"]].filter(Boolean).join(" ")}
        aria-label="Explore these concepts"
        dir="ltr"
      >
        <h2>Explore these ideas</h2>
        <ul>
          {solution.related.map(({ href, label }) => (
            <li key={href}>
              <Link href={href}>{label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <NextPage href="/teams" title="Back to teams" colour={solution.colour} />
    </MarketingSurface>
  );
}
