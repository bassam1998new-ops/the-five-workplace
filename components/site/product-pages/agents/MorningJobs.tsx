import type { ReactElement } from "react";
import { NightJobs } from "../shared/NightJobs";
import { SectionHeading } from "../ProductParts";

export function MorningJobs(): ReactElement {
  return (
    <section className="w">
      <SectionHeading title="Good morning. Here is the night’s work." lead="You decide what goes out." />
      <NightJobs />
    </section>
  );
}
