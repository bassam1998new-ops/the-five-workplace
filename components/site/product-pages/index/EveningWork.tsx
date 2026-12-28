import type { ReactElement } from "react";
import Link from "next/link";
import { NightJobs } from "../shared/NightJobs";
import { ProductPicture } from "../ProductPicture";
import { SectionHeading } from "../ProductParts";
import { SiteDrawing } from "../shared/SiteDrawing";
import { illustrationStyle } from "../style";

export function EveningWork(): ReactElement {
  return (
    <section className="eve pan" id="eve">
      <div className="w">
        <SectionHeading
          title="You go home. The agents keep working."
          lead="Give an agent a task before you leave. In the morning the result is waiting, and you decide what goes out."
          rise={false}
        />
      </div>
      <div className="swap">
        <ProductPicture
          file="big.webp"
          width={2400}
          height={1350}
          alt="The office by day, full of people and agents"
        />
        <ProductPicture
          file="eve.webp"
          width={2400}
          height={1350}
          alt="The same office in the evening, with only the agents still at work"
          className="late"
        />
        <p className="clock">
          <b>{"9:00"}</b>
          <b className="late">{"21:00"}</b>
        </p>
      </div>
      <div className="w">
        <NightJobs />
        <p style={illustrationStyle({ marginTop: "18px" })}>
          <Link className="go2" href="/agents">
            {"How agents work here "}
            <SiteDrawing name="arrow" />
          </Link>
        </p>
      </div>
    </section>
  );
}
