import type { ReactElement } from "react";
import { ProductPage } from "../ProductPage";
import { OfficeHero } from "./OfficeHero";
import { NearbyQuestions } from "./NearbyQuestions";
import { AgentDesks } from "./AgentDesks";
import { RoomFeatures } from "./RoomFeatures";
import { Availability } from "./Availability";
import { CallIllustration } from "./CallIllustration";
import { FloorDesign } from "./FloorDesign";
import { OfficeFacts } from "./OfficeFacts";
import { OfficeQuestions } from "./OfficeQuestions";
import { NextProduct } from "./NextProduct";

export function OfficePage(): ReactElement {
  return (
    <ProductPage lastCall="Walk in with your team">
      <OfficeHero />
      <NearbyQuestions />
      <AgentDesks />
      <RoomFeatures />
      <Availability />
      <CallIllustration />
      <FloorDesign />
      <OfficeFacts />
      <OfficeQuestions />
      <NextProduct />
    </ProductPage>
  );
}
