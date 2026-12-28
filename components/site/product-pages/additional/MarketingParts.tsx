import Link from "next/link";
import type { ReactElement, ReactNode } from "react";
import { SiteMain } from "../../frame";
import { ProductPicture, type Picture } from "../ProductPicture";
import { illustrationStyle } from "../style";
import "../product-content.css";
import "./additional-content.css";

export function MarketingSurface({ children }: { readonly children: ReactNode }): ReactElement {
  return <SiteMain className="site-product-content">{children}</SiteMain>;
}

interface PictureHeroProps {
  readonly title: string;
  readonly lead?: string;
  readonly colour: string;
  readonly picture: Picture;
  readonly offset?: string;
  readonly pictureWidth?: string;
  readonly children?: ReactNode;
  readonly action?: { readonly label: string; readonly href: string };
}

export function PictureHero({
  title,
  lead,
  colour,
  picture,
  offset,
  pictureWidth,
  children,
  action,
}: PictureHeroProps): ReactElement {
  return (
    <header
      className="ph2"
      style={illustrationStyle({
        "--c": colour,
        ...(offset ? { "--x": offset } : {}),
        ...(pictureWidth ? { "--wd": pictureWidth } : {}),
      })}
    >
      <ProductPicture {...picture} eager sizes="(max-width: 860px) 150vw, 98vw" />
      <div className="w">
        <div className="c">
          <h1>{title}</h1>
          {lead && <p className="lead">{lead}</p>}
          {action && (
            <Link className="b" href={action.href}>
              {action.label}
            </Link>
          )}
          {children}
        </div>
      </div>
    </header>
  );
}

interface TableData {
  readonly columns: readonly [string, ...string[]];
  readonly rows: readonly (readonly [string, ...string[]])[];
}
export function MarketingTable({
  data,
  label,
  wide = false,
  boldFirst = false,
}: {
  readonly data: TableData;
  readonly label: string;
  readonly wide?: boolean;
  readonly boldFirst?: boolean;
}): ReactElement {
  return (
    <div className={wide ? "tb n5" : "tb"} role="region" aria-label={label} tabIndex={0}>
      <table>
        <thead>
          <tr>
            {data.columns.map((column, index) => (
              <th key={column} scope="col">
                {index === 0 ? <span className="site-sr-only">{column}</span> : column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map(([label, ...values]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {values.map((value, index) => (
                <td key={data.columns[index + 1]}>{boldFirst && index === 0 ? <b>{value}</b> : value}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface Question {
  readonly question: string;
  readonly answer: string;
}
export function Questions({
  questions,
  firstOpen = false,
}: {
  readonly questions: readonly Question[];
  readonly firstOpen?: boolean;
}): ReactElement {
  return (
    <>
      {questions.map(({ question, answer }, index) => (
        <details key={question} open={firstOpen && index === 0}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>
      ))}
    </>
  );
}

export function FAQData({ questions }: { readonly questions: readonly Question[] }): ReactElement {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
  return <script type="application/ld+json">{JSON.stringify(data).replaceAll("<", "\\u003c")}</script>;
}

export function LegalPage({
  title,
  sections,
}: {
  readonly title: string;
  readonly sections: readonly { readonly title: string; readonly text: string }[];
}): ReactElement {
  return (
    <MarketingSurface>
      <section className="w plain band">
        <div className="legal">
          <h1>{title}</h1>
          <p className="legal-draft">Draft of 25 December 2026. Not in force until it is approved.</p>
          {sections.map((section) => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              <p>{section.text}</p>
            </section>
          ))}
        </div>
      </section>
    </MarketingSurface>
  );
}
