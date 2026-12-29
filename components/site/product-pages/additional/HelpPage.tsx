"use client";
import Link from "next/link";
import { useState, type ReactElement, type ReactNode } from "react";
import { NextPage } from "../../next-page";
import { FAQData, MarketingSurface, PictureHero, type Question } from "./MarketingParts";
import { HELP_GROUPS } from "./editorial-content";

function matchingQuestions(query: string) {
  const words = query.trim().toLocaleLowerCase("en").split(/\s+/u).filter(Boolean);
  return HELP_GROUPS.map((group) => ({
    ...group,
    questions: group.questions.filter(({ question, answer }) =>
      words.every((word) => `${question} ${answer}`.toLocaleLowerCase("en").includes(word)),
    ),
  })).filter((group) => group.questions.length > 0);
}

export function HelpPage({ children }: { readonly children?: ReactNode }): ReactElement {
  const [query, setQuery] = useState("");
  const groups = matchingQuestions(query);
  const searching = query.trim().length > 0;
  return (
    <MarketingSurface>
      <PictureHero
        title="How can we help?"
        colour="#CBE9D3"
        picture={{
          file: "a-help.webp",
          width: 1800,
          height: 1013,
          alt: "A clay woman at a help desk hands a map to a visitor",
        }}
      >
        <div className="find">
          <label htmlFor="hq" className="site-sr-only">
            Search the answers
          </label>
          <input
            className="big-in"
            id="hq"
            type="search"
            autoComplete="off"
            placeholder="Search the answers"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
          />
        </div>
      </PictureHero>
      <section className="band w">
        <p className="lead" role="status" hidden={groups.length > 0}>
          No answer with those words. <Link href="/contact">Ask us</Link> and a person will reply.
        </p>
        <div className="kinds">
          {groups.map((group) => (
            <section key={`${group.title}:${String(searching)}`}>
              <h2>{group.title}</h2>
              {group.questions.map(({ question, answer }) => (
                <details key={`${question}:${query}`} open={searching}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </section>
          ))}
        </div>
        <FAQData questions={HELP_GROUPS.flatMap<Question>((group) => group.questions)} />
      </section>
      {children}
      <NextPage href="/contact" title="Ask a person" colour="#EFC4AE" />
    </MarketingSurface>
  );
}
