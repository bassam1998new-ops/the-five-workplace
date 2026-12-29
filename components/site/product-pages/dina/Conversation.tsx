import type { ReactElement } from "react";
import { DinaExample } from "../examples/DinaExample";
import { Rise } from "../../rise";
import { illustrationStyle } from "../style";

export function Conversation(): ReactElement {
  return (
    <section className="w">
      <Rise className="try" style={illustrationStyle({ "--c": "#D3CDF0" })}>
        <div>
          <h2>{"Ask about the work you can see"}</h2>
          <p className="lead">
            {
              "She answers from the chats, notes and calendar you may access, shows her sources and asks before changing anything."
            }
          </p>
        </div>
        <DinaExample />
      </Rise>
    </section>
  );
}
