import type { Contract, Field } from "./contract.ts";

const typeOf = ({ type }: Field): string => ("named" in type ? type.named : type.scalar);

function fieldChanges(owner: string, before: readonly Field[], after: readonly Field[]): string[] {
  return before.flatMap((old) => {
    const now = after.find((field) => field.name === old.name);
    const name = `${owner}.${old.name}`;
    if (now === undefined) return [`${name} is gone`];
    if (typeOf(now) !== typeOf(old)) return [`${name} was ${typeOf(old)} and is now ${typeOf(now)}`];
    return now.nullable && !old.nullable ? [`${name} can now be null`] : [];
  });
}

const missing = (owner: string, before: readonly string[], after: readonly string[]): string[] =>
  before.filter((name) => !after.includes(name)).map((name) => `${owner} ${name} is gone`);

/** What an app built from `before` could no longer read in the events of `after`. New things are not listed. */
export function breakingEventChanges(before: Contract, after: Contract): string[] {
  return [
    ...before.events.flatMap((old) => {
      const now = after.events.find((event) => event.type === old.type);
      return now === undefined ? [`${old.type} is gone`] : fieldChanges(old.type, old.fields, now.fields);
    }),
    ...[...before.objects].flatMap(([name, fields]) =>
      fieldChanges(name, fields, after.objects.get(name) ?? []),
    ),
    ...[...before.enums].flatMap(([name, words]) => missing(name, words, after.enums.get(name) ?? [])),
    ...before.topics.flatMap((old) => {
      const now = after.topics.find((topic) => topic.prefix === old.prefix);
      return missing(`${old.prefix}<${old.id}>`, old.events, now?.events ?? []);
    }),
  ];
}
