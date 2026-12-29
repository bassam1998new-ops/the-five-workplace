import type { ReactElement } from "react";
import Link from "next/link";
import { FactGrid } from "../ProductParts";
import { SectionHeading } from "../ProductParts";
import { SiteDrawing } from "../shared/SiteDrawing";
import { illustrationStyle } from "../style";

export function InControl(): ReactElement {
  return (
    <section className="w">
      <SectionHeading title="You stay in charge" />
      <FactGrid
        facts={[
          {
            title: "Agents ask first",
            text: "They ask for a person’s approval before sending anything. You can review the work and its destination.",
          },
          {
            title: "Every step is on record",
            text: "See what an agent did, when it did it and what it cost.",
          },
          {
            title: "Your data stays yours",
            text: "Owners can export company data excluding private messages. People can export their own data.",
          },
        ]}
      />
      <p style={illustrationStyle({ marginTop: "26px" })}>
        <Link className="go2" href="/security">
          {"How we keep it safe "}
          <SiteDrawing name="arrow" />
        </Link>
      </p>
    </section>
  );
}
