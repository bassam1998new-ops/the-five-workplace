import type { ReactElement } from "react";
import { ProductFilmHero } from "../ProductParts";

export function AgentsHero(): ReactElement {
  return (
    <ProductFilmHero
      title="Colleagues that work while you sleep"
      lead="Atlas does research, Forge writes code, Nova does marketing and Sage answers support. Each has a desk, a job and a limit."
      action="Connect your first agent"
      colour="#D3CDF0"
      film="agents"
    />
  );
}
