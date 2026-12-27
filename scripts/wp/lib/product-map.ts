import { type FrozenScreen, type FrozenStory, linkedKeys } from "./frozen-design.ts";

export interface Feature {
  readonly id: string;
  readonly area: string;
  readonly name: string;
  readonly who: string;
  readonly goal: string;
  readonly rules: readonly string[];
  readonly stories: readonly number[];
  readonly journeys: readonly string[];
  readonly everyday: readonly string[];
  readonly designed: readonly string[];
  readonly agents: readonly string[];
  /** Only the phone's own screens. A number that the desktop has too comes along by itself. */
  readonly android: readonly string[];
  /** Only what the iPhone has and Android does not. A number that Android has too comes along by itself. */
  readonly ios?: readonly string[];
  readonly marketing: readonly string[];
  /** Design requests that wait for a drawing. */
  readonly requests?: readonly string[];
}

export interface ProductMap {
  readonly areas: readonly { readonly code: string; readonly name: string; readonly goal: string }[];
  readonly features: readonly Feature[];
  readonly foundations: Readonly<Record<string, readonly number[]>>;
  readonly prototypeOnly: Readonly<Record<string, string>>;
}

/** Groups 1 to 13 and 15 mean the same on the desktop and on the phones, up to 10.28 (prototype/android/SCREENS.md). */
function onBoth(id: string): boolean {
  const [group = 0, number = 0] = id.split(".").map(Number);
  return (group <= 13 && !(group === 10 && number > 28)) || group === 15;
}

export function featureScreens(feature: Feature, screens: ReadonlyMap<string, FrozenScreen>): string[] {
  const shared = feature.designed.filter((id) => onBoth(id) && screens.has(`android ${id}`));
  const android = [...shared, ...feature.android];
  const ios = [...feature.designed.filter(onBoth), ...feature.android].filter((id) =>
    screens.has(`ios ${id}`),
  );
  return [
    ...feature.everyday,
    ...linkedKeys({ ...feature, android, ios: [...new Set([...ios, ...(feature.ios ?? [])])] }),
  ];
}

function ownerProblems(map: ProductMap, screens: ReadonlyMap<string, FrozenScreen>): string[] {
  const owners = new Map<string, string[]>([...screens.keys()].map((key) => [key, []]));
  for (const key of Object.keys(map.prototypeOnly)) owners.get(key)?.push("prototype only");
  const problems: string[] = [];
  for (const feature of map.features) {
    for (const key of featureScreens(feature, screens)) {
      const owner = owners.get(key);
      if (owner === undefined) problems.push(`${feature.id} names "${key}", which is not a frozen screen.`);
      else owner.push(feature.id);
    }
  }
  for (const [key, ids] of owners) {
    if (ids.length === 0) problems.push(`"${key}" belongs to no feature.`);
    if (ids.length > 1) problems.push(`"${key}" belongs to more than one feature: ${ids.join(", ")}.`);
  }
  return problems;
}

function storyProblems(map: ProductMap, stories: ReadonlyMap<number, FrozenStory>): string[] {
  const placed = new Set([
    ...map.features.flatMap((feature) => feature.stories),
    ...Object.values(map.foundations).flat(),
  ]);
  return [...stories]
    .filter(([issue, { title }]) => !placed.has(issue) && /^\[(WP|WPC|OFF|QA)-/u.test(title))
    .map(([issue, { title }]) => `#${String(issue)} ${title} has no feature.`);
}

export function mapProblems(
  map: ProductMap,
  screens: ReadonlyMap<string, FrozenScreen>,
  stories: ReadonlyMap<number, FrozenStory>,
): string[] {
  const { features } = map;
  return [
    ...features
      .filter((feature) => feature.rules.length === 0)
      .map((feature) => `${feature.id} does not say how it must work.`),
    ...features
      .filter((feature) => feature.stories.length === 0)
      .map((feature) => `${feature.id} has no story that builds it.`),
    ...ownerProblems(map, screens),
    ...storyProblems(map, stories),
  ];
}
