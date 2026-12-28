import type { ReactElement } from "react";
import { ProductPicture } from "../ProductPicture";
import { Rise } from "../../rise";
import { illustrationStyle } from "../style";

export function FloorDesign(): ReactElement {
  return (
    <Rise as="section" className="w wide">
      <h2 style={illustrationStyle({ maxWidth: "14em" })}>{"Design your own office floor"}</h2>
      <p className="lead mut" style={illustrationStyle({ marginTop: "16px" })}>
        {"Start from a template, drag out a room, and set who can walk in."}
      </p>
      <div className="plate" style={illustrationStyle({ "--c": "#D5E7F3" })}>
        <div className="fd">
          <ProductPicture
            file="c-draw.webp"
            width={1500}
            height={628}
            alt="Floor editor with a new quiet room being drawn"
            className="fw"
          />
        </div>
      </div>
    </Rise>
  );
}
