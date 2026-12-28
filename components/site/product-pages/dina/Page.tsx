import type { ReactElement } from "react";
import { ProductPage } from "../ProductPage";
import { DinaHero } from "./DinaHero";
import { Conversation } from "./Conversation";
import { DinaFeatures } from "./DinaFeatures";
import { AskFirst } from "./AskFirst";
import { NextProduct } from "./NextProduct";

export function DinaPage(): ReactElement {
  return (
    <ProductPage lastCall="Give Dina her first meeting">
      <DinaHero />
      <Conversation />
      <DinaFeatures />
      <AskFirst />
      <NextProduct />
    </ProductPage>
  );
}
