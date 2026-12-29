import type { ReactElement } from "react";
import Link from "next/link";
import { ProductPicture } from "../ProductPicture";
import { Rise } from "../../rise";
import { SectionHeading } from "../ProductParts";
import { SiteDrawing } from "../shared/SiteDrawing";
import { illustrationStyle } from "../style";

export function AgentDesks(): ReactElement {
  return (
    <section className="w">
      <SectionHeading
        title="Your AI agents have desks here too"
        lead="You can see what each one is working on. When an agent needs an answer, it tells you from its desk."
      />
      <Rise className="ag">
        <ProductPicture
          file="agent-desks.webp"
          width={1800}
          height={1013}
          alt="Two AI agents, Atlas and Nova, at their own desks, and a colleague turning round to answer Atlas"
        />
        <div className="tk5">
          <b>{"Atlas"}</b>
          <p>{"The three prices are ready. Shall I send them to Lina?"}</p>
        </div>
        <span className="tg nv">{"Nova is writing the careers page"}</span>
      </Rise>
      <p style={illustrationStyle({ marginTop: "26px" })}>
        <Link className="go2" href="/agents">
          {"How agents work here "}
          <SiteDrawing name="arrow" />
        </Link>
      </p>
    </section>
  );
}
