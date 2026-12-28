import type { ReactElement } from "react";
import { ProductPage } from "../ProductPage";
import { AppsHero } from "./AppsHero";
import { PhoneScreens } from "./PhoneScreens";
import { PhoneFacts } from "./PhoneFacts";
import { NextProduct } from "./NextProduct";

export function AppsPage(): ReactElement {
  return (
    <ProductPage lastCall="Take the office with you">
      <AppsHero />
      <PhoneScreens />
      <PhoneFacts />
      <NextProduct />
    </ProductPage>
  );
}
