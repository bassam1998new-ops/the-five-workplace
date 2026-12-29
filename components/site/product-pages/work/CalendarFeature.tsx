import type { ReactElement } from "react";
import { SplitFeature } from "../ProductParts";

export function CalendarFeature(): ReactElement {
  return (
    <section className="w">
      <SplitFeature
        title="See the day before it starts"
        text="Tasks sit next to meetings. Drop one on a free hour and the calendar keeps the time for you."
        colour="#D3CDF0"
        picture={{
          file: "s-cal.webp",
          width: 2000,
          height: 1194,
          alt: "A calendar month with meetings and tasks",
        }}
      />
    </section>
  );
}
