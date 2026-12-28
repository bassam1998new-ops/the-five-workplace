import type { ReactElement } from "react";
import { FactGrid } from "../ProductParts";
import { illustrationStyle } from "../style";

export function WorkFacts(): ReactElement {
  return (
    <section className="w" style={illustrationStyle({ paddingBottom: "clamp(72px,9vw,136px)" })}>
      <FactGrid
        facts={[
          { title: "Needs you", text: "Everything waiting for your answer, in one place." },
          { title: "Board or list", text: "The same project, the way you like to look at it." },
          { title: "Timer", text: "Start it on a task and the hours go to the right project." },
          { title: "Repeat", text: "Weekly tasks come back on their own." },
          { title: "Private projects", text: "Only the people you add know it exists." },
          { title: "Teams from HR", text: "People and teams stay up to date with The Five HR." },
        ]}
      />
    </section>
  );
}
