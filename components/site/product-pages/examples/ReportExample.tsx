"use client";

import type { ReactElement } from "react";
import { illustrationStyle } from "../style";
import { useCycle } from "./use-cycle";

const REPORTS = [
  {
    question: "How many things got done?",
    answer: "16 this week, 11 fewer than last week",
    rows: [
      ["26 Oct", 20],
      ["2 Nov", 34],
      ["9 Nov", 27],
      ["This week", 16],
    ],
    suffix: "",
  },
  {
    question: "Who has the most to do?",
    answer: "You have 5 open tasks. Lina and Sara have one each",
    rows: [
      ["You", 5],
      ["Yousef", 3],
      ["Maya", 3],
      ["Omar", 2],
      ["Lina", 1],
      ["Sara", 1],
    ],
    suffix: "",
  },
  {
    question: "Which project is furthest?",
    answer: "Employee Portal, at 57%",
    rows: [
      ["Employee Portal", 57],
      ["HR Onboarding", 50],
      ["Product Website", 25],
      ["Mobile App", 20],
    ],
    suffix: "%",
  },
] as const;

const DELAYS = [5200, 5200, 5200];

export function ReportExample(): ReactElement {
  const { ref, index, playing } = useCycle(DELAYS);
  const report = REPORTS[index] ?? REPORTS[0];
  const scale = report.suffix === "%" ? 100 : Math.max(...report.rows.map((row) => row[1]));
  return (
    <div
      className="try report-example"
      data-playing={playing}
      style={illustrationStyle({ "--c": "#F3CF76" })}
    >
      <div>
        <h2>Ask about the work</h2>
        <ol className="qs">
          {REPORTS.map(({ question }, position) => (
            <li key={question} className={position === index ? "on" : undefined}>
              {question}
            </li>
          ))}
        </ol>
      </div>
      <div ref={ref} className="crd" role="group" aria-label="Illustrated report">
        <h3>{report.answer}</h3>
        <div className="bars" key={report.question}>
          {report.rows.map(([name, value]) => (
            <div key={name}>
              <span>{name}</span>
              <i
                aria-hidden="true"
                style={illustrationStyle({ "--w": `${String((value / scale) * 100)}%` })}
              />
              <b>
                {value}
                {report.suffix}
              </b>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
