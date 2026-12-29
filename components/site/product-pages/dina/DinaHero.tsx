import type { ReactElement } from "react";
import { ProductFilmHero } from "../ProductParts";

export function DinaHero(): ReactElement {
  return (
    <ProductFilmHero
      title="Dina remembers, so you don’t have to"
      lead="She sits in the meeting, writes it down and gets the follow-up ready."
      action="Invite Dina to a meeting"
      colour="#D3CDF0"
      film="dina"
    />
  );
}
