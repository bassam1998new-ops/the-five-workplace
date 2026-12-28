import type { ReactElement } from "react";
import { ProductPicture } from "../ProductPicture";
import { Rise } from "../../rise";
import { illustrationStyle } from "../style";

export function SuggestedHours(): ReactElement {
  return (
    <section className="band w">
      <Rise className="wide">
        <h2 style={illustrationStyle({ maxWidth: "15em" })}>{"Your week fills in its own hours"}</h2>
        <p className="lead mut" style={illustrationStyle({ marginTop: "16px" })}>
          {
            "Meetings and tasks become suggested hours. Keep them, change them, or throw them out, then close the week."
          }
        </p>
        <div className="plate" style={illustrationStyle({ "--c": "#F3CF76" })}>
          <ProductPicture
            file="c-time.webp"
            width={1600}
            height={575}
            alt="A week of hours with suggested entries to accept"
            className="fw"
          />
        </div>
      </Rise>
    </section>
  );
}
