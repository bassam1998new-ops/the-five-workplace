import Link from "next/link";
import type { ReactElement } from "react";
import { MarketingSurface, MarketingTable, PictureHero } from "../product-pages/additional/MarketingParts";
import { ProductPicture } from "../product-pages/ProductPicture";
import { SectionHeading } from "../product-pages/ProductParts";
import { illustrationStyle } from "../product-pages/style";
import { Rise } from "../rise";
import { guides, type Guide, type HelpGuide } from "./content";
import styles from "./resources.module.css";

function ResourceCard({ guide }: { readonly guide: Guide }): ReactElement {
  return (
    <li className={styles["cardItem"]}>
      <Link href={guide.path} className={styles["card"]}>
        <div
          className={styles["cardPicture"]}
          style={illustrationStyle({ "--resource-colour": guide.colour })}
        >
          <ProductPicture {...guide.picture} sizes="(max-width: 760px) 90vw, 400px" />
        </div>
        <div className={styles["cardWords"]}>
          <small className={styles["eyebrow"]}>Guide · {guide.topic}</small>
          <h3>{guide.cardTitle}</h3>
          <p>{guide.summary}</p>
          <span className={styles["read"]}>
            Read the guide <span aria-hidden="true">→</span>
          </span>
        </div>
      </Link>
    </li>
  );
}

export function ResourcesPage(): ReactElement {
  return (
    <MarketingSurface>
      <div dir="ltr">
        <PictureHero
          title="Small changes for a better working day."
          lead="A shared office is useful when everyone knows where to go, what needs doing and who can help. Three practical guides for teams that work remotely, in the same room, or a bit of both."
          colour="#CBE9D3"
          picture={{
            file: "a-help.webp",
            width: 1800,
            height: 1013,
            alt: "An illustrated help desk where a visitor receives a map",
          }}
        />
      </div>
      <section className="w band" dir="ltr">
        <SectionHeading title="Pick a guide" lead="Practical ideas to use with your team this week." />
        <Rise as="ul" className={styles["grid"]}>
          {guides.map((guide) => (
            <ResourceCard key={guide.path} guide={guide} />
          ))}
        </Rise>
      </section>
      <section className={["w section-bottom", styles["more"]].filter(Boolean).join(" ")} dir="ltr">
        <h2>Explore the ideas behind Workplace</h2>
        <p>
          See the <Link href="/office">office</Link>, <Link href="/work">work</Link> and{" "}
          <Link href="/agents">AI agent</Link> concepts, or find an answer in <Link href="/help">Help</Link>.
        </p>
      </section>
    </MarketingSurface>
  );
}

function Fields({
  fields,
}: {
  readonly fields: NonNullable<Guide["sections"][number]["fields"]>;
}): ReactElement {
  return (
    <dl className={styles["template"]}>
      {fields.map(({ label, text }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

function ArticleSection({ section }: { readonly section: Guide["sections"][number] }): ReactElement {
  return (
    <section id={section.anchor} className={styles["section"]}>
      <h2>{section.title}</h2>
      {section.paragraphs?.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      {section.fields && <Fields fields={section.fields} />}
      {section.items && (
        <ul className={styles["points"]}>
          {section.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
      {section.checklist && <MarketingTable data={section.checklist} label={section.title} />}
    </section>
  );
}

type ArticleGuide = Guide | HelpGuide;

const collections = {
  resources: { label: "Resources", href: "/resources", back: "All guides", eyebrow: "Guide" },
  help: { label: "Help", href: "/help", back: "Help and answers", eyebrow: "Help guide" },
} as const;

type Collection = keyof typeof collections;

function GuideHeader({
  guide,
  collection,
}: {
  readonly guide: ArticleGuide;
  readonly collection: Collection;
}): ReactElement {
  const navigation = collections[collection];
  return (
    <header className={styles["guideHeader"]}>
      <nav aria-label={navigation.label}>
        <Link href={navigation.href}>← {navigation.back}</Link>
      </nav>
      <p className={styles["eyebrow"]}>
        {navigation.eyebrow} · {guide.topic}
      </p>
      <h1>{guide.title}</h1>
      {guide.introduction.map((paragraph) => (
        <p className="lead" key={paragraph}>
          {paragraph}
        </p>
      ))}
      <div
        className={styles["articlePicture"]}
        style={illustrationStyle({ "--resource-colour": guide.colour })}
      >
        <ProductPicture {...guide.picture} sizes="(max-width: 820px) 90vw, 760px" eager />
      </div>
    </header>
  );
}

function RelatedLinks({
  guide,
  collection,
}: {
  readonly guide: ArticleGuide;
  readonly collection: Collection;
}): ReactElement {
  return (
    <nav className={styles["related"]} aria-label="Read next">
      <h2>Next steps</h2>
      <ul>
        {guide.related.map(({ href, label }) => (
          <li key={href}>
            <Link href={href}>{label}</Link>
          </li>
        ))}
        {collection === "resources" && (
          <li>
            <Link href="/resources">All guides</Link>
          </li>
        )}
        <li>
          <Link href="/help">Help and answers</Link>
        </li>
      </ul>
    </nav>
  );
}

function ArticleContents({ guide }: { readonly guide: HelpGuide }): ReactElement {
  return (
    <nav className={styles["contents"]} aria-label="On this page">
      <h2>On this page</h2>
      <ul>
        {guide.sections.map(({ title, anchor }) => (
          <li key={anchor}>
            <Link href={`#${anchor}`}>{title}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

type GuidePageProps =
  | { readonly guide: Guide; readonly collection?: "resources" }
  | { readonly guide: HelpGuide; readonly collection: "help" };

export function GuidePage(props: GuidePageProps): ReactElement {
  const { guide, collection = "resources" } = props;
  return (
    <MarketingSurface>
      <section className="w plain band" dir="ltr">
        <article className={styles["article"]}>
          <GuideHeader guide={guide} collection={collection} />
          {props.collection === "help" && <ArticleContents guide={props.guide} />}
          {guide.sections.map((section) => (
            <ArticleSection key={section.title} section={section} />
          ))}
          <RelatedLinks guide={guide} collection={collection} />
        </article>
      </section>
    </MarketingSurface>
  );
}
