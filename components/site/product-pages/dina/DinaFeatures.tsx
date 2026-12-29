import type { ReactElement } from "react";
import { SplitFeature } from "../ProductParts";

export function DinaFeatures(): ReactElement {
  return (
    <section className="w">
      <SplitFeature
        title="The whole meeting, in words"
        text="Who said what and when, in English and Arabic. The people who took part can search it, copy it or open the short version with decisions and tasks."
        colour="#B3CEE2"
        picture={{
          file: "c-notes.webp",
          width: 1000,
          height: 750,
          alt: "Weekly sync, written out by speaker, with a line in Arabic",
        }}
      />
      <SplitFeature
        title="She keeps an eye on it"
        text="Ask Dina to watch a channel for urgent messages. She checks for as long as you say, then stops."
        colour="#CBE9D3"
        picture={{
          file: "c-watch.webp",
          width: 1100,
          height: 602,
          alt: "Dina offers to watch the support channel for 1, 3 or 7 days",
        }}
        flipped
      />
    </section>
  );
}
