import type { ReactElement } from "react";
import { FactGrid } from "../ProductParts";
import { illustrationStyle } from "../style";

export function PhoneFacts(): ReactElement {
  return (
    <section className="w" style={illustrationStyle({ paddingBottom: "clamp(72px,9vw,136px)" })}>
      <FactGrid
        facts={[
          {
            title: "Start on the phone, finish at the desk",
            text: "Drafts, calls and tasks are the same everywhere.",
          },
          {
            title: "Talk instead of typing",
            text: "Hold the button and Dina writes the message or the task.",
          },
          { title: "Alerts you choose", text: "Only people and projects you picked can buzz the phone." },
        ]}
      />
    </section>
  );
}
