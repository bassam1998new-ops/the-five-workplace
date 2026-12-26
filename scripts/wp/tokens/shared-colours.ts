import type { Token } from "./model.ts";

/** The soft brand colours by the name every app uses, and the room that holds each one on the web. */
const ROOM_OF = {
  butter: "meeting",
  lime: "open-workspace",
  sky: "team-desks",
  lilac: "focus-booths",
  peach: "lounge",
  cloud: "game-corner",
  mint: "garden",
} as const;

/** The colours that are the same in every app. The phone repos compare their own theme with this file. */
export function sharedColours(tokens: readonly Token[], header: string): string {
  const colours = Object.entries(ROOM_OF).map(([name, room]) => {
    const token = tokens.find(({ path }) => path.join(".") === `color.room.${room}`);
    if (token === undefined) throw new Error(`The shared colour ${name} needs the token color.room.${room}`);
    return [name, token.value];
  });
  return `${JSON.stringify({ about: header, colours: Object.fromEntries(colours) as object }, null, 2)}\n`;
}
