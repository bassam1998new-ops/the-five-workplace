import type { ReactElement } from "react";
import { FactGrid } from "../ProductParts";
import { SectionHeading } from "../ProductParts";

export function NearbyQuestions(): ReactElement {
  return (
    <section className="w">
      <SectionHeading
        title="A quick question should not need a meeting"
        lead="Remote teams lose time on links, calendars and “are you there?”. In a virtual office you simply look up and see."
      />
      <FactGrid
        facts={[
          {
            title: "You see who is free",
            text: "Everyone’s status is on the floor, so you know before you ask.",
          },
          {
            title: "You walk over",
            text: "Stand next to someone and you are talking. There is no link to send.",
          },
          {
            title: "New people find their way",
            text: "On day one they see the whole team and where each person sits.",
          },
        ]}
      />
    </section>
  );
}
