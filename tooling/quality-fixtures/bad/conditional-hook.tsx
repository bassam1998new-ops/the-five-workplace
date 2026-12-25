import { useState, type ReactElement } from "react";

export function Greeting({ name }: { readonly name: string | null }): ReactElement | null {
  if (name === null) return null;
  const [greeting] = useState("Hello");
  return <p>{`${greeting} ${name}`}</p>;
}
