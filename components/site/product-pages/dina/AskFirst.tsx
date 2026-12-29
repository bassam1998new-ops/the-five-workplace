import type { ReactElement } from "react";
import { FactGrid } from "../ProductParts";
import { SectionHeading } from "../ProductParts";

export function AskFirst(): ReactElement {
  return (
    <section className="band w">
      <SectionHeading title="She asks first" />
      <FactGrid
        facts={[
          { title: "Before she sends", text: "You read the message and press send." },
          { title: "Before she changes", text: "You see what was there and what will be there." },
          {
            title: "Before she remembers",
            text: "She shows the note she wants to keep. You can delete it any day.",
          },
        ]}
      />
    </section>
  );
}
