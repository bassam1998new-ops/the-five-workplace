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
          { title: "Agents ask first", text: "They send, publish or change nothing unless you allow it." },
          {
            title: "Every step is on record",
            text: "See what an agent did, when it did it and what it cost.",
          },
          { title: "Your data stays yours", text: "The owner can export it at any time." },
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
