import Link from "next/link";
import type { ReactElement } from "react";
import { SectionHeading } from "../ProductParts";
import { illustrationStyle } from "../style";
import { PLANS } from "./plan-content";
import "./additional-content.css";

export function PlanCards(): ReactElement {
  return (
    <div className="plans">
      {PLANS.map((plan, index) => (
        <article
          key={plan.name}
          className="gc on"
          style={illustrationStyle({ "--k": index, "--g": plan.gradient })}
        >
          <div className="gc-glow" aria-hidden="true" />
          <div className="gc-card">
            <h3>{plan.name}</h3>
            <div className="amt">{plan.amount}</div>
            <small>
              {plan.lines.map((line, lineIndex) => (
                <span key={line}>
                  {lineIndex > 0 && <br />}
                  {line}
                </span>
              ))}
            </small>
            <ul>
              {plan.benefits.map((benefit) => (
                <li key={benefit}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
            <Link className="b" href={plan.href}>
              {plan.action}
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}

export function HomePricing(): ReactElement {
  return (
    <section className="w">
      <SectionHeading
        title="One price for the whole company"
        lead="Hire someone and the price stays the same until you reach the next plan."
      />
      <PlanCards />
      <p className="plans-link">
        <Link className="go2" href="/prices">
          Every difference between the plans{" "}
          <svg
            viewBox="0 0 24 24"
            width="24"
            height="24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 12h16M13 5l7 7-7 7" />
          </svg>
        </Link>
      </p>
    </section>
  );
}
