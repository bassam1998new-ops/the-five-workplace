import Link from "next/link";
import type { ReactElement } from "react";
import { HeroFilm } from "../film";
import type { HeroFilmName } from "../film/films";
import { Rise } from "../rise";
import { ProductPicture, type Picture } from "./ProductPicture";
import { illustrationStyle } from "./style";

interface HeroProps {
  readonly title: string;
  readonly lead: string;
  readonly action: string;
  readonly colour: string;
  readonly film: HeroFilmName;
}

export function ProductFilmHero({ title, lead, action, colour, film }: HeroProps): ReactElement {
  return (
    <header className="ph2 live" style={illustrationStyle({ "--c": colour })}>
      <HeroFilm name={film} />
      <div className="w">
        <div className="c">
          <h1>{title}</h1>
          <p className="lead">{lead}</p>
          <Link className="b" href="/start">
            {action}
          </Link>
        </div>
      </div>
    </header>
  );
}

interface HeadingProps {
  readonly title: string;
  readonly lead?: string;
  readonly rise?: boolean;
}

export function SectionHeading({ title, lead, rise = true }: HeadingProps): ReactElement {
  const words = (
    <>
      <h2>{title}</h2>
      {lead !== undefined && <p className="lead">{lead}</p>}
    </>
  );
  return rise ? <Rise className="top">{words}</Rise> : <div className="top">{words}</div>;
}

interface Fact {
  readonly title: string;
  readonly text: string;
}

export function FactGrid({ facts }: { readonly facts: readonly Fact[] }): ReactElement {
  return (
    <Rise className="fa">
      {facts.map(({ title, text }) => (
        <div key={title}>
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
      ))}
    </Rise>
  );
}

interface SplitProps {
  readonly title: string;
  readonly text: string;
  readonly colour: string;
  readonly picture: Picture;
  readonly flipped?: boolean;
}

export function SplitFeature({ title, text, colour, picture, flipped = false }: SplitProps): ReactElement {
  return (
    <Rise className={flipped ? "duo f" : "duo"}>
      <div>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
      <div className="plate" style={illustrationStyle({ "--c": colour })}>
        <ProductPicture {...picture} sizes="(max-width: 860px) 90vw, 50vw" />
      </div>
    </Rise>
  );
}
