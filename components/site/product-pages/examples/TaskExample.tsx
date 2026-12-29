"use client";

import { useEffect, useState, type ReactElement } from "react";
import { illustrationStyle } from "../style";
import { useCycle } from "./use-cycle";

const TASKS = [
  ["Send the client deck to Omar on Friday", "Send the client deck", "Omar", "Friday", "Product Website"],
  ["Test the new phone menu with Sara tomorrow", "Test the new phone menu", "Sara", "Tomorrow", "Mobile App"],
  ["Welcome the new hire with Maya on Monday", "Welcome the new hire", "Maya", "Monday", "HR Onboarding"],
] as const;

const DELAYS = [6200, 6200, 6200];

type Task = (typeof TASKS)[number];

function TaskTurn({ task, playing }: { readonly task: Task; readonly playing: boolean }): ReactElement {
  const [phrase, title, person, day, project] = task;
  const [length, setLength] = useState(0);

  useEffect(() => {
    if (!playing) return;
    let typed = 0;
    const timer = window.setInterval(() => {
      typed += 1;
      setLength(typed);
      if (typed === phrase.length) window.clearInterval(timer);
    }, 45);
    return () => {
      window.clearInterval(timer);
    };
  }, [phrase, playing]);

  const complete = !playing || length === phrase.length;
  return (
    <div>
      <p className="big-in">
        <span>{playing ? phrase.slice(0, length) : phrase}</span>
        <i aria-hidden="true" />
      </p>
      <div className="res" hidden={!complete}>
        <b>{title}</b>
        <div className="tags">
          <span style={illustrationStyle({ "--c": "#D3CDF6" })}>{person}</span>
          <span style={illustrationStyle({ "--c": "#F6D06A" })}>{day}</span>
          <span style={illustrationStyle({ "--c": "#CBE9D3" })}>{project}</span>
        </div>
      </div>
    </div>
  );
}

export function TaskExample(): ReactElement {
  const { ref, index, playing } = useCycle(DELAYS);
  const task = TASKS[index] ?? TASKS[0];
  return (
    <div ref={ref} className="task-example" data-playing={playing} role="group" aria-label="Illustrated task">
      <TaskTurn key={`${task[0]}:${String(playing)}`} task={task} playing={playing} />
    </div>
  );
}
