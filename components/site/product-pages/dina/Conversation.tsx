import type { ReactElement } from "react";
import { DinaExample } from "../examples/DinaExample";
import { Rise } from "../../rise";
import { illustrationStyle } from "../style";

export function Conversation(): ReactElement {
  return (
    <section className="w">
      <Rise className="try" style={illustrationStyle({ "--c": "#D3CDF0" })}>
        <div>
          <h2>{"Ask her anything about the company"}</h2>
          <p className="lead">
            {"She answers from your own chats, notes and calendar, and asks before she changes anything."}
          </p>
        </div>
        <DinaExample />
      </Rise>
    </section>
  );
}
