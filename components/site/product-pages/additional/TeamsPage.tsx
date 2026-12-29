import Link from "next/link";
import type { ReactElement } from "react";
import { ProductPage } from "../ProductPage";
import { ProductPicture } from "../ProductPicture";
import { FactGrid, SectionHeading } from "../ProductParts";
import { illustrationStyle } from "../style";
import { Rise } from "../../rise";
import { NextPage } from "../../next-page";
import { PictureHero } from "./MarketingParts";
import { distributedTeams, productTeams, supportTeams } from "../../solutions/content";
import styles from "../../solutions/solution-links.module.css";

const TEAM_TYPES = [
  {
    kind: "Agency",
    title: "A room for every client",
    text: "Clients can join a meeting by link, without joining the company. Hours go to the right project and on to the invoice.",
    colour: "#F3CF76",
    picture: { file: "f-board.webp", width: 337, height: 403, alt: "" },
  },
  {
    kind: "Product team",
    story: productTeams,
    title: "Design and engineering at one table",
    text: "A review room where people drop in, and one board from idea to done. Forge takes the small fixes overnight.",
    colour: "#D3CDF0",
    picture: { file: "f-desk.webp", width: 411, height: 377, alt: "" },
  },
  {
    kind: "Support team",
    story: supportTeams,
    title: "The front desk is never empty",
    text: "Dina watches the channel for urgent messages. Sage writes the replies and a person sends them.",
    colour: "#CBE9D3",
    picture: { file: "f-booth.webp", width: 260, height: 405, alt: "" },
  },
  {
    kind: "More than one city",
    story: distributedTeams,
    title: "Cairo and Dubai on one floor",
    text: "Local time is on every card, and meetings are written down for those who were asleep.",
    colour: "#B3CEE2",
    picture: { file: "f-table.webp", width: 457, height: 345, alt: "" },
  },
] as const;

function TeamCards(): ReactElement {
  return (
    <section className="w">
      <SectionHeading title="Set up for the way you work" />
      <Rise className="tm4">
        {TEAM_TYPES.map((team) => (
          <article key={team.kind} style={illustrationStyle({ "--c": team.colour })}>
            <div>
              <small>{team.kind}</small>
              <h3>{team.title}</h3>
              <p>{team.text}</p>
              {"story" in team && (
                <Link href={team.story.path} className={styles["teamLink"]}>
                  {team.story.link} <span aria-hidden="true">→</span>
                </Link>
              )}
            </div>
            <ProductPicture {...team.picture} sizes="150px" />
          </article>
        ))}
      </Rise>
    </section>
  );
}

export function TeamsPage(): ReactElement {
  return (
    <ProductPage lastCall="Bring everyone in">
      <PictureHero
        title="Five cities, one front door"
        lead="People at home, in a café and at headquarters walk into the same office."
        colour="#F3CF76"
        picture={{
          file: "a-homes.webp",
          width: 1800,
          height: 1013,
          alt: "Five clay homes joined by bridges to one round office",
        }}
        action={{ label: "Bring your team in", href: "/start" }}
      />
      <TeamCards />
      <section className="w">
        <Rise>
          <ProductPicture
            file="s-teams.webp"
            width={2000}
            height={1194}
            alt="Teams with their leads, desks and channels"
            className="one"
          />
        </Rise>
      </section>
      <section className="band w">
        <FactGrid
          facts={[
            {
              title: "One account, separate products",
              text: "The Five account is planned to be shared, but Workplace membership is separate. People are not added automatically from HR.",
            },
            { title: "Leave is on the map", text: "An empty desk says who covers and when they are back." },
            {
              title: "Leads run their own team",
              text: "They invite, plan and approve hours for their people only.",
            },
          ]}
        />
      </section>
      <NextPage href="/prices" title="Prices" colour="#CBE9D3" />
    </ProductPage>
  );
}
