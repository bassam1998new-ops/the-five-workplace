import type { ReactElement } from "react";
import { ProductPicture } from "../ProductPicture";
import { Rise } from "../../rise";
import { SectionHeading } from "../ProductParts";

export function WorkflowFeature(): ReactElement {
  return (
    <section className="band w">
      <SectionHeading
        title="Say the rule once"
        lead="“When a client emails, give Omar a task and tell #sales.” Dina builds the workflow, and you can see each time it ran."
      />
      <Rise className="one">
        <ProductPicture
          file="s-flows.webp"
          width={2000}
          height={1194}
          alt="A list of eight workflows with their last run"
        />
      </Rise>
    </section>
  );
}
