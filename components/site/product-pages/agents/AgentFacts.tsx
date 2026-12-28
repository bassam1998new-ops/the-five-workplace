import type { ReactElement } from "react";
import { FactGrid } from "../ProductParts";

export function AgentFacts(): ReactElement {
  return (
    <section className="band w">
      <FactGrid
        facts={[
          { title: "Cost first", text: "You see how many credits a task needs before it starts." },
          { title: "Every step", text: "Open a result and read what the agent did." },
          { title: "Pause", text: "One button stops them all." },
        ]}
      />
    </section>
  );
}
