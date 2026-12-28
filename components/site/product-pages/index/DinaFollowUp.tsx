import type { ReactElement } from "react";
import Link from "next/link";
import { DinaExample } from "../examples/DinaExample";
import { ProductPicture } from "../ProductPicture";
import { Rise } from "../../rise";
import { SiteDrawing } from "../shared/SiteDrawing";

export function DinaFollowUp(): ReactElement {
  return (
    <section className="dina pan">
      <div className="w dgrid">
        <Rise className="pd">
          <h2>{"Dina takes the notes, then does the follow-up"}</h2>
          <p className="lead">{"Nothing is sent or changed until you say yes."}</p>
          <DinaExample />
          <Link className="go2" href="/dina">
            {"Meet Dina "}
            <SiteDrawing name="arrow" />
          </Link>
        </Rise>
        <ProductPicture
          file="dina.webp"
          width={1920}
          height={1080}
          alt="Dina stands beside three people at a meeting table, writing on a clipboard as finished notes float up"
          className="pic"
        />
      </div>
    </section>
  );
}
