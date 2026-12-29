import type { ReactElement } from "react";
import { FactGrid } from "../ProductParts";

export function ReportFacts(): ReactElement {
  return (
    <section className="band w">
      <FactGrid
        facts={[
          {
            title: "Decide on the spot",
            text: "Ask Maya, move the date or hand it to an agent without leaving the page.",
          },
          {
            title: "For one person, a team or everyone",
            text: "Change two words at the top and the report is rewritten.",
          },
          { title: "Compare", text: "Put two teams or two months next to each other." },
          { title: "Every Monday", text: "Schedule a report and it arrives in the channel you pick." },
          { title: "Your own numbers", text: "Each person sees their own week. Leads see their team." },
          {
            title: "No secret tracking",
            text: "Monitoring is off by default. People are informed and accept the notice; activity capture is limited to their own task timer.",
          },
        ]}
      />
    </section>
  );
}
