import type { ReactElement } from "react";
import { ProductFilmHero } from "../ProductParts";

export function AgentsHero(): ReactElement {
  return (
    <ProductFilmHero
      title="Colleagues that work while you sleep"
      lead="Choose the agents that suit your team: Atlas for research, Forge for code, Nova for marketing and Sage for support. Each has a job and a limit."
      action="Connect your first agent"
      colour="#D3CDF0"
      film="agents"
    />
  );
}
