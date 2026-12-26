import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ReactElement } from "react";
import { wpTokens } from "../../../../lib/wp/design/generated/tokens";

const { day, night, signal } = wpTokens.color;

/** The words and uses printed under each colour on the Language board. */
const SWATCH_GROUPS = [
  {
    title: "Day cards · the default look",
    swatches: [
      ["Paper", day.page, "page"],
      ["White", day.surface, "panels"],
      ["Mist", day.surface2, "inner boxes"],
      ["Text", day.text, "body"],
      ["Quiet", day.quiet, "labels"],
      ["Ink", day["cta-bg"], "main action"],
    ],
  },
  {
    title: "Night cards · dark mode, same rules",
    swatches: [
      ["Night", night.page, "page"],
      ["Charcoal", night.surface, "panels"],
      ["Graphite", night.surface2, "controls"],
      ["Ash", night.text, "body"],
      ["Smoke", night.quiet, "labels"],
      ["Butter", night["cta-bg"], "main action"],
    ],
  },
  {
    title: "Signals · each has one job",
    swatches: [
      ["Butter", signal.butter, "brand pill and the meeting room"],
      ["Coral", signal.coral, "live, leave and alerts only"],
      ["White", signal.paper, "inner bars and light buttons on cards"],
    ],
  },
] as const;

const { numbers, ...textStyles } = wpTokens.type;

function Swatches({ title, swatches }: (typeof SWATCH_GROUPS)[number]): ReactElement {
  return (
    <section className="rounded-card bg-surface p-6">
      <h2 className="text-overline text-quiet uppercase">{title}</h2>
      <ul className="mt-3 grid grid-cols-6 gap-3">
        {swatches.map(([name, colour, use]) => (
          <li key={name} className="text-caption text-quiet">
            <span className="block h-16 rounded-inner border border-line" style={{ background: colour }} />
            <strong className="mt-2 block text-label text-head">{name}</strong>
            <bdi>{colour}</bdi>
            {` · ${use}`}
          </li>
        ))}
      </ul>
    </section>
  );
}

function TextSizes(): ReactElement {
  return (
    <section className="rounded-card bg-surface p-6" style={{ fontVariantNumeric: numbers }}>
      <h2 className="text-overline text-quiet uppercase">Text sizes</h2>
      <ul className="mt-3 flex flex-col gap-3 text-head">
        {Object.entries(textStyles).map(([name, { fontFamily, ...style }]) => (
          <li key={name} style={{ ...style, fontFamily: fontFamily.join(", ") }}>
            {`${name} · ${style.fontSize} / ${String(style.fontWeight)}`}
          </li>
        ))}
      </ul>
    </section>
  );
}

function TokenSheet(): ReactElement {
  return (
    <main className="flex flex-col gap-5 p-6">
      {SWATCH_GROUPS.map((group) => (
        <Swatches key={group.title} {...group} />
      ))}
      <TextSizes />
    </main>
  );
}

const meta = {
  title: "ThemeRoot",
  component: TokenSheet,
  // The sheet is a whole page with its own panels.
  parameters: { frame: "page" },
} satisfies Meta<typeof TokenSheet>;

export default meta;

export const Tokens: StoryObj<typeof meta> = {};
