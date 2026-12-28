import type { ReactElement } from "react";
import { ProductFilmHero } from "../ProductParts";

export function WorkHero(): ReactElement {
  return (
    <ProductFilmHero
      title="Every project on one page"
      lead="What is due, what is late and who has too much. The next step is written on the folder."
      action="Start your first project"
      colour="#EFC4AE"
      film="work"
    />
  );
}
