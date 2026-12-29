import type { ReactElement } from "react";
import { SplitFeature } from "../ProductParts";

export function AgentSharing(): ReactElement {
  return (
    <section className="w">
      <SplitFeature
        title="Nothing happens until you press Allow"
        text="A new agent says what it wants to see and what it wants to do. You decide, line by line."
        colour="#D3CDF0"
        picture={{
          file: "c-allow.webp",
          width: 900,
          height: 1110,
          alt: "Connect Echo: what it can see and what it can do",
        }}
      />
      <SplitFeature
        title="Share a project, not the company"
        text="Choose the channels and projects an outside agent may read, within your own access. Stop sharing with one press."
        colour="#B3CEE2"
        picture={{
          file: "c-share.webp",
          width: 912,
          height: 540,
          alt: "What Echo can read: one channel and one project",
        }}
        flipped
      />
    </section>
  );
}
