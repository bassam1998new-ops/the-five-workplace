import type { ReactElement } from "react";
import { ProductPicture } from "../ProductPicture";
import { Rise } from "../../rise";
import { SectionHeading } from "../ProductParts";

export function AgentsAtNight(): ReactElement {
  return (
    <section className="band w">
      <SectionHeading
        title="Look in on them any time"
        lead="Who is working, who needs an answer and what is finished. Give the next task from the same room."
      />
      <Rise className="one">
        <ProductPicture
          file="eve.webp"
          width={2400}
          height={1350}
          alt="The whole office in the evening, with only the agents still at their desks"
        />
      </Rise>
    </section>
  );
}
