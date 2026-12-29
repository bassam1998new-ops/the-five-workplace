import type { ReactElement } from "react";
import { ProductPage } from "../ProductPage";
import { HomeHero } from "./HomeHero";
import { ArrivalBlock } from "./ArrivalBlock";
import { ProductHighlights } from "./ProductHighlights";
import { WalkAround } from "./WalkAround";
import { DinaFollowUp } from "./DinaFollowUp";
import { EveningWork } from "./EveningWork";
import { MakeAndPhone } from "./MakeAndPhone";
import { ConnectedSuite } from "./ConnectedSuite";
import { InControl } from "./InControl";
import { HomePricing } from "../additional/PlanCards";
import { HomeQuestions } from "./HomeQuestions";

export function IndexPage(): ReactElement {
  return (
    <ProductPage lastCall="Open your office today">
      <HomeHero />
      <ArrivalBlock />
      <ProductHighlights />
      <WalkAround />
      <DinaFollowUp />
      <EveningWork />
      <MakeAndPhone />
      <ConnectedSuite />
      <InControl />
      <HomePricing />
      <HomeQuestions />
    </ProductPage>
  );
}
