"use client";

import type { ReactElement } from "react";
import { ProductPicture } from "../ProductPicture";
import { illustrationStyle } from "../style";
import { useCycle } from "./use-cycle";

const CONVERSATIONS = [
  [
    "What did we decide about the offsite?",
    "Cairo Hub, 26 November. Lina confirmed it in #general. Shall I add it to the calendar?",
    "Yes, add it",
    "Added for 26 November.",
  ],
  [
    "Find 30 minutes with Omar",
    "You are both free tomorrow, 2:00 to 2:30. Shall I send the invite?",
    "Yes, send it",
    "Sent for tomorrow at 2:00.",
  ],
  [
    "Turn the meeting into tasks",
    "Three tasks: mockups for Lina, pricing copy for Maya, the launch date for Omar. Create them?",
    "Yes, create them",
    "Done. All three were told.",
  ],
] as const;

const DELAYS = [9000, 9000, 9000];

export function DinaExample(): ReactElement {
  const { ref, index, playing } = useCycle(DELAYS);
  const turns = CONVERSATIONS[index] ?? CONVERSATIONS[0];
  return (
    <div
      ref={ref}
      className="ask"
      data-playing={playing}
      role="group"
      aria-label="Illustrated Dina conversation"
    >
      {turns.map((text, turn) => (
        <div key={text} className={turn % 2 === 0 ? "qu" : "an"} style={illustrationStyle({ "--k": turn })}>
          {turn % 2 !== 0 && (
            <ProductPicture file="dina-wave.webp" width={520} height={520} alt="" sizes="40px" />
          )}
          <p>{text}</p>
        </div>
      ))}
    </div>
  );
}
