import type { ReactElement } from "react";
import { SplitFeature } from "../ProductParts";

export function RoomFeatures(): ReactElement {
  return (
    <section className="w">
      <SplitFeature
        title="Talk by walking up to someone"
        text="Sound follows distance. Walk up to Lina and she hears you. Step away and the conversation is over."
        colour="#F3CF76"
        picture={{
          file: "c-near.webp",
          width: 718,
          height: 526,
          alt: "Nearby panel: Lina and Sara can hear you, with Wave and Message buttons",
        }}
      />
      <SplitFeature
        title="Lock a meeting room, and people knock"
        text="Anyone can see that a meeting is on and who is inside. To join, they knock and leave a short note."
        colour="#D3CDF0"
        picture={{
          file: "c-knock.webp",
          width: 712,
          height: 418,
          alt: "Meeting room is locked, with a Knock button",
        }}
        flipped
      />
      <SplitFeature
        title="Book a meeting room from its door"
        text="Every room keeps its own day. See what is on, pick a free hour, and the booking is in the calendar."
        colour="#CBE9D3"
        picture={{
          file: "c-book.webp",
          width: 716,
          height: 766,
          alt: "Meeting room with three meetings today and free times to book",
        }}
      />
    </section>
  );
}
