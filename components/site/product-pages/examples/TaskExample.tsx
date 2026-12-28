"use client";

import type { ReactElement } from "react";
import { illustrationStyle } from "../style";
import { useCycle } from "./use-cycle";

const TASKS = [
  ["Send the client deck to Omar on Friday", "Send the client deck", "Omar", "Friday", "Product Website"],
  ["Test the new phone menu with Sara tomorrow", "Test the new phone menu", "Sara", "Tomorrow", "Mobile App"],
  ["Welcome the new hire with Maya on Monday", "Welcome the new hire", "Maya", "Monday", "HR Onboarding"],
] as const;

const DELAYS = [6200, 6200, 6200];

export function TaskExample(): ReactElement {
  const { ref, index, playing } = useCycle(DELAYS);
  const [phrase, title, person, day, project] = TASKS[index] ?? TASKS[0];
  return (
    <div ref={ref} className="task-example" data-playing={playing} role="group" aria-label="Illustrated task">
      <div key={phrase}>
        <p className="big-in">
          <span>{phrase}</span>
          <i aria-hidden="true" />
        </p>
        <div className="res example-result">
          <b>{title}</b>
          <div className="tags">
            <span style={illustrationStyle({ "--c": "#D3CDF6" })}>{person}</span>
            <span style={illustrationStyle({ "--c": "#F6D06A" })}>{day}</span>
            <span style={illustrationStyle({ "--c": "#CBE9D3" })}>{project}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
