import type { ReactElement } from "react";
import { ProductPage } from "../ProductPage";
import { FactGrid, SectionHeading } from "../ProductParts";
import { NextPage } from "../../next-page";
import { PictureHero, MarketingTable } from "./MarketingParts";
import { ROLES_TABLE } from "./editorial-content";

export function SecurityPage(): ReactElement {
  return (
    <ProductPage lastCall="Open a safe office">
      <PictureHero
        title="You hold the keys"
        lead="Decide who comes in, what they see and what they can change."
        colour="#D3CDF0"
        offset="22vw"
        picture={{
          file: "a-safe.webp",
          width: 1800,
          height: 1013,
          alt: "A clay reception desk with keys on the wall and a safe full of folders",
        }}
        action={{ label: "What each role can do", href: "#roles" }}
      />
      <section className="band w" id="roles">
        <SectionHeading title="What each role can do" />
        <MarketingTable label="What each role can do" data={ROLES_TABLE} wide />
      </section>
      <section className="w section-bottom">
        <FactGrid
          facts={[
            {
              title: "Sign-in",
              text: "A code to your email, with a second step if you want one. Company sign-in (SSO) comes with Pro.",
            },
            { title: "Guests", text: "A guest gets one room or one project, and an end date." },
            { title: "Agents", text: "Each has its own access, a spending limit and a full history." },
            { title: "Audit log", text: "Who changed what and when, on Pro and Business." },
            {
              title: "Activity tracking",
              text: "Off by default. People are asked first and see their own data.",
            },
            { title: "Your data", text: "The owner can export it at any time." },
          ]}
        />
      </section>
      <NextPage href="/contact" title="Ask us" colour="#EFC4AE" />
    </ProductPage>
  );
}
