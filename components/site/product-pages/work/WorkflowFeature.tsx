import type { ReactElement } from "react";
import { ProductPicture } from "../ProductPicture";
import { Rise } from "../../rise";
import { SectionHeading } from "../ProductParts";

export function WorkflowFeature(): ReactElement {
  return (
    <section className="band w">
      <SectionHeading
        title="Say the rule once"
        lead="Example: “When a client emails, prepare a task for Omar.” Review the workflow and permissions before turning it on, then see each time it runs."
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
