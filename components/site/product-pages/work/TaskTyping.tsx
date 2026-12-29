import type { ReactElement } from "react";
import { Rise } from "../../rise";
import { TaskExample } from "../examples/TaskExample";
import { illustrationStyle } from "../style";

export function TaskTyping(): ReactElement {
  return (
    <section className="w">
      <Rise className="try" style={illustrationStyle({ "--c": "#EFC4AE" })}>
        <div>
          <h2>{"Write it the way you would say it"}</h2>
          <p className="lead">{"The person, the day and the project fall into place."}</p>
        </div>
        <TaskExample />
      </Rise>
    </section>
  );
}
