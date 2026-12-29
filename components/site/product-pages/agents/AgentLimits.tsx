import type { ReactElement } from "react";
import { Rise } from "../../rise";
import { illustrationStyle } from "../style";

export function AgentLimits(): ReactElement {
  return (
    <section className="w">
      <Rise className="try" style={illustrationStyle({ "--c": "#CBE9D3" })}>
        <div>
          <h2>{"You set the limits"}</h2>
          <p className="lead">
            {"This is what Nova may do. Every agent has its own list, and you can change it any day."}
          </p>
        </div>
        <dl className="lims">
          <div>
            <dt>{"Write drafts"}</dt>
            <dd>{"On its own"}</dd>
          </div>
          <div>
            <dt>{"Publish a page"}</dt>
            <dd>{"Asks you first"}</dd>
          </div>
          <div>
            <dt>{"Send emails"}</dt>
            <dd>{"Asks you first"}</dd>
          </div>
          <div>
            <dt>{"Spend over the credit limit"}</dt>
            <dd>{"Never"}</dd>
          </div>
        </dl>
      </Rise>
    </section>
  );
}
