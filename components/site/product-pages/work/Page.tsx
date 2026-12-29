import type { ReactElement } from "react";
import { ProductPage } from "../ProductPage";
import { WorkHero } from "./WorkHero";
import { TaskTyping } from "./TaskTyping";
import { SuggestedHours } from "./SuggestedHours";
import { CalendarFeature } from "./CalendarFeature";
import { WorkflowFeature } from "./WorkflowFeature";
import { WorkFacts } from "./WorkFacts";
import { NextProduct } from "./NextProduct";

export function WorkPage(): ReactElement {
  return (
    <ProductPage lastCall="Put the first project on the table">
      <WorkHero />
      <TaskTyping />
      <SuggestedHours />
      <CalendarFeature />
      <WorkflowFeature />
      <WorkFacts />
      <NextProduct />
    </ProductPage>
  );
}
