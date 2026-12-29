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
        <p className="mut table-note">
          Authorised billing people can pay for products and complete purchase setup without HR permission or
          a Workplace member seat. Paying does not give access to employee or Workplace work records, or a
          member seat.
        </p>
      </section>
      <section className="w section-bottom">
        <FactGrid
          facts={[
            {
              title: "Sign-in",
              text: "Use your Five account. Companies can require a second sign-in step. Company sign-in (SSO) comes with Pro and Business.",
            },
            {
              title: "Shared links",
              text: "Share a meeting or an explicitly chosen item by link. This is not a company invitation or a member role.",
            },
            {
              title: "Agents",
              text: "Each agent works within its authorised access and spending limit. A person approves anything before it is sent.",
            },
            { title: "Audit log", text: "Who changed what and when, on Pro and Business." },
            {
              title: "Activity tracking",
              text: "Off by default. People are informed and accept the notice; activity capture is limited to their own task timer.",
            },
            {
              title: "Your data",
              text: "Owners can export company data excluding private messages. Each person can export their own data.",
            },
          ]}
        />
      </section>
      <NextPage href="/contact" title="Ask us" colour="#EFC4AE" />
    </ProductPage>
  );
}
