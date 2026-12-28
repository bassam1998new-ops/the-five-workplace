import type { ReactElement } from "react";
import { Rise } from "../../rise";
import { SiteDrawing } from "../shared/SiteDrawing";
import { illustrationStyle } from "../style";

export function MessageExample(): ReactElement {
  return (
    <section className="w">
      <Rise className="try" style={illustrationStyle({ "--c": "#CBE9D3" })}>
        <div>
          <h2>{"One message, and the work is done"}</h2>
          <div className="crd" style={illustrationStyle({ marginTop: "28px" })}>
            <div className="hd">
              <span className="av">
                <SiteDrawing name="person" />
              </span>
              <b>{"Lina Youssef"}</b>
              <span className="mut">{"10:24"}</span>
            </div>
            <p>{"Let’s go with Cairo Hub on 26 November for the offsite. Omar, can you book it?"}</p>
          </div>
        </div>
        <ul className="outs">
          <li style={illustrationStyle({ "--k": "0", "--c": "#D3CDF6" })}>
            <b>{"A task"}</b>
            <span>{"Book Cairo Hub for 26 November. Omar, this week."}</span>
          </li>
          <li style={illustrationStyle({ "--k": "1", "--c": "#F6D06A" })}>
            <b>{"A decision"}</b>
            <span>{"Offsite: Cairo Hub, 26 November. Saved for everyone in #general."}</span>
          </li>
          <li style={illustrationStyle({ "--k": "2", "--c": "#F5CBB6" })}>
            <b>{"A call"}</b>
            <span>{"Lina and Omar are both free, so they talk now."}</span>
          </li>
          <li style={illustrationStyle({ "--k": "3", "--c": "#B9D2E6" })}>
            <b>{"A reminder"}</b>
            <span>{"It comes back to you tomorrow at 9:00."}</span>
          </li>
        </ul>
      </Rise>
    </section>
  );
}
