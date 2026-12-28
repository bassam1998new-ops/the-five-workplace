import type { ReactElement } from "react";
import { ProductPage } from "../ProductPage";
import { AgentsHero } from "./AgentsHero";
import { ArrivalBlock } from "./ArrivalBlock";
import { AgentsAtNight } from "./AgentsAtNight";
import { MorningJobs } from "./MorningJobs";
import { AgentLimits } from "./AgentLimits";
import { AgentSharing } from "./AgentSharing";
import { AgentFacts } from "./AgentFacts";
import { NextProduct } from "./NextProduct";

export function AgentsPage(): ReactElement {
  return (
    <ProductPage lastCall="Hire your first agent">
      <AgentsHero />
      <ArrivalBlock />
      <AgentsAtNight />
      <MorningJobs />
      <AgentLimits />
      <AgentSharing />
      <AgentFacts />
      <NextProduct />
    </ProductPage>
  );
}
