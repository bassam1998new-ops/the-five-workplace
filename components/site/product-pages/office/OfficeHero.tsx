import type { ReactElement } from "react";
import { ProductFilmHero } from "../ProductParts";

export function OfficeHero(): ReactElement {
  return (
    <ProductFilmHero
      title="The virtual office you can walk into"
      lead="See who is free, walk over and talk. No meeting link, no waiting for a reply."
      action="Open your office free"
      colour="#CFE6F3"
      film="office"
    />
  );
}
