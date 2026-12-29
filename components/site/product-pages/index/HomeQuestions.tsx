import type { ReactElement } from "react";

export function HomeQuestions(): ReactElement {
  return (
    <section className="w faq">
      <h2>{"Good to know first"}</h2>
      <div>
        <details open>
          <summary>{"Do we have to walk around an office to use it?"}</summary>
          <p>
            {
              "No. Chat, calls, projects and reports all work on their own. The office shows who is free and lets you walk over when a message would take longer."
            }
          </p>
        </details>
        <details>
          <summary>{"Can an agent send something without asking?"}</summary>
          <p>
            {
              "No. Agents can prepare work, but a person approves anything before it is sent. Dina shows proposed changes before making them."
            }
          </p>
        </details>
        <details>
          <summary>{"What are Dina credits?"}</summary>
          <p>
            {
              "Dina and the agents use credits when they work. Each plan includes a monthly amount, and you see the cost of a task before it starts."
            }
          </p>
        </details>
        <details>
          <summary>{"Do we need The Five HR or The Five Finance?"}</summary>
          <p>
            {
              "No. Workplace runs on its own. Use the same Five account for different products, with separate company access and authorised connections."
            }
          </p>
        </details>
      </div>
    </section>
  );
}
