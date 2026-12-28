import type { ReactElement } from "react";
import { ProductPage } from "../ProductPage";
import { FactGrid } from "../ProductParts";
import { PictureHero } from "./MarketingParts";

export function AboutPage(): ReactElement {
  return (
    <ProductPage lastCall="Come and see the office">
      <PictureHero
        title="Work is people first"
        lead="We make the place they meet, the records they need and the money that keeps it running."
        colour="#B3CEE2"
        offset="31vw"
        pictureWidth="72vw"
        picture={{
          file: "islands.webp",
          width: 1920,
          height: 1080,
          alt: "Three small clay islands joined by bridges",
        }}
        action={{ label: "Write to the team", href: "/contact" }}
      />
      <section className="band w">
        <div className="legal about-essay">
          <h2>Small companies should not need nine tools and someone to connect them</h2>
          <p>
            One person joins, and HR, the office and payroll should all know it. So we make three products
            that share the same people and the same records. Use one, or all three.
          </p>
          <p>
            We built Workplace because remote days got quiet. You could see everyone’s tasks and nobody’s
            face. We wanted to look up, see who is around and walk over.
          </p>
        </div>
      </section>
      <section className="w section-bottom">
        <FactGrid
          facts={[
            { title: "The Five Workplace", text: "The office, chat, projects and agents." },
            { title: "The Five HR", text: "People, leave, hiring and payroll." },
            { title: "The Five Finance", text: "Invoices, expenses and reports." },
          ]}
        />
      </section>
    </ProductPage>
  );
}
