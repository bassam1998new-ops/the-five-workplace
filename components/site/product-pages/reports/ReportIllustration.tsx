import type { ReactElement } from "react";
import { ReportExample } from "../examples/ReportExample";
import { Rise } from "../../rise";

export function ReportIllustration(): ReactElement {
  return (
    <section className="w">
      <Rise>
        <ReportExample />
      </Rise>
    </section>
  );
}
