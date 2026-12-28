import type { ReactElement } from "react";
import { ProductPicture } from "../ProductPicture";
import { Rise } from "../../rise";

export function ConnectedSuite(): ReactElement {
  return (
    <section className="isl pan">
      <Rise className="w">
        <h2>{"Better together with HR and Finance"}</h2>
        <p className="lead">
          {
            "Workplace runs on its own. Add The Five HR or The Five Finance and they share the same people and records."
          }
        </p>
      </Rise>
      <ProductPicture
        file="islands.webp"
        width={1920}
        height={1080}
        alt="Three small clay islands joined by bridges: an HR office, the Workplace, and a finance office"
        className="pic"
      />
      <div className="w three">
        <div>
          <h3>{"The Five HR"}</h3>
          <p>{"A new hire gets a desk, the right channels and a first week."}</p>
        </div>
        <div>
          <h3>{"The Five Workplace"}</h3>
          <p>{"Leave shows in the office, on the calendar and in the project plan."}</p>
        </div>
        <div>
          <h3>{"The Five Finance"}</h3>
          <p>{"Project hours are ready when it is time to send the invoice."}</p>
        </div>
      </div>
    </section>
  );
}
