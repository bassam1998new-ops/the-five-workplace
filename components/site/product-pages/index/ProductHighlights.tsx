import type { ReactElement } from "react";
import Link from "next/link";
import { CardFilm } from "../../film";
import { SectionHeading } from "../ProductParts";
import { SiteDrawing } from "../shared/SiteDrawing";
import { illustrationStyle } from "../style";

const HIGHLIGHTS = [
  {
    film: "chat",
    colour: "#CBE9D3",
    href: "/chat",
    title: "Messages that turn into work",
    text: "Make a task, a decision or a call from any message.",
    action: "See the chat",
    wide: false,
  },
  {
    film: "work",
    colour: "#EFC4AE",
    href: "/work",
    title: "Every project on one page",
    text: "What is due, what is late and who has too much.",
    action: "See the projects",
    wide: false,
  },
  {
    film: "reports",
    colour: "#F3CF76",
    href: "/reports",
    title: "Reports you can act on",
    text: "Read how the week went in plain sentences, then ask, move a date or hand over a task on the same line.",
    action: "See the reports",
    wide: true,
  },
] as const;

export function ProductHighlights(): ReactElement {
  return (
    <section className="w">
      <SectionHeading
        title="Everything the company does, in one place"
        lead="Your conversations, work and files in one Workplace, within the access your team has chosen."
      />
      <div className="shows">
        {HIGHLIGHTS.map(({ film, colour, href, title, text, action, wide }) => (
          <article
            key={film}
            className={wide ? "show wide" : "show"}
            style={illustrationStyle({ "--c": colour })}
          >
            <div className="t">
              <h3>{title}</h3>
              <p>{text}</p>
              <Link className="go2" href={href}>
                {action} <SiteDrawing name="arrow" />
              </Link>
            </div>
            <CardFilm name={film} wide={wide} />
          </article>
        ))}
      </div>
    </section>
  );
}
