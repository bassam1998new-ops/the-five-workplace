import type { ReactElement } from "react";
import { ProductFilmHero } from "../ProductParts";

export function ReportsHero(): ReactElement {
  return (
    <ProductFilmHero
      title="See how the week went"
      lead="Reports in plain sentences, with the answer and the button on the same line."
      action="Get your first report"
      colour="#F3CF76"
      film="reports"
    />
  );
}
