import Link from "next/link";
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
            "Workplace runs on its own. Use one Five account for the products you choose, with separate permissions and company access."
          }
        </p>
        <Link className="go2" href="/workplace-hr">
          See how Workplace and HR work together →
        </Link>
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
          <p>{"People, leave, hiring and payroll."}</p>
        </div>
        <div>
          <h3>{"The Five Workplace"}</h3>
          <p>{"Office, chat, meetings, projects and agents."}</p>
        </div>
        <div>
          <h3>{"The Five Finance"}</h3>
          <p>{"Invoices, expenses and reports."}</p>
        </div>
      </div>
    </section>
  );
}
