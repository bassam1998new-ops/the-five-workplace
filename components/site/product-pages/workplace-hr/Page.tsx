import Link from "next/link";
import type { ReactElement } from "react";
import { MarketingSurface, PictureHero } from "../additional/MarketingParts";
import { FactGrid, SectionHeading, SplitFeature } from "../ProductParts";
import { NextPage } from "../../next-page";

function HRDayStories(): ReactElement {
  return (
    <section className="w band">
      <SectionHeading
        title="One account. Two products. Your choice."
        lead="Use Workplace on its own or alongside The Five HR. Choose the company and products you need; each product keeps its own access."
      />
      <SplitFeature
        title="Make the first day feel like the first day."
        text="Keep the employee record and HR onboarding in The Five HR. Choose the people you want to invite into Workplace, then give the new colleague introductions and a first-week plan. An HR record is not an invitation to the office."
        colour="#CBE9D3"
        picture={{
          file: "x-hr.webp",
          width: 900,
          height: 563,
          alt: "The approved illustrated Five HR office",
        }}
      />
      <SplitFeature
        title="When someone is away, the team can plan around it."
        text="Review leave in The Five HR with the right permission. When your company chooses a connection between the products, share only the authorised availability information so the team can plan around approved time off. The team needs to know who is away and when they return, not their reason for leave."
        colour="#F3CF76"
        picture={{
          file: "s-cal.webp",
          width: 2000,
          height: 1194,
          alt: "The Workplace calendar with meetings and work",
        }}
        flipped
      />
      <SplitFeature
        title="Keep the day’s work with the people doing it."
        text="Use Workplace for conversations, meetings, projects and task time. Use The Five HR for employment records, attendance and payroll. Task time is not attendance. Each product controls who may see or change its records."
        colour="#D3CDF0"
        picture={{
          file: "s-work.webp",
          width: 2000,
          height: 1194,
          alt: "The Workplace projects and tasks design",
        }}
      />
    </section>
  );
}

function AccessChoices(): ReactElement {
  return (
    <section className="w band">
      <SectionHeading title="Give people the access they need" />
      <FactGrid
        facts={[
          {
            title: "Choose the right product",
            text: "A Five account is not automatic access to every company or product. Choose which people have Workplace access.",
          },
          {
            title: "Pay without opening HR records",
            text: "An authorised billing person can complete purchase and setup without HR permission. Paying does not give access to employee records or a Workplace member seat.",
          },
          {
            title: "Share a link, not the company",
            text: "A link to a meeting or an explicitly shared item gives only that specific access, not company membership or a new role.",
          },
        ]}
      />
      <p>
        <Link className="go2" href="/teams">
          Explore teams in Workplace →
        </Link>
      </p>
    </section>
  );
}

export function WorkplaceHRPage(): ReactElement {
  return (
    <MarketingSurface>
      <PictureHero
        title="From the first day to the everyday."
        lead="HR looks after employment. Workplace brings people together to do their work. One Five account, separate products and permissions."
        colour="#B3CEE2"
        picture={{
          file: "islands.webp",
          width: 1920,
          height: 1080,
          alt: "Illustrated Five product islands connected by bridges",
        }}
        action={{ label: "Explore The Five HR", href: "https://thefive.space" }}
      />
      <HRDayStories />
      <AccessChoices />
      <NextPage href="/start" title="Open your Workplace" colour="#B3CEE2" />
    </MarketingSurface>
  );
}
