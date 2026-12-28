import type { ReactElement } from "react";
import { ProductPicture } from "../ProductPicture";
import { Rise } from "../../rise";
import { SplitFeature } from "../ProductParts";
import { illustrationStyle } from "../style";

export function ReadAndHuddle(): ReactElement {
  return (
    <section className="band w">
      <SplitFeature
        title="Know who has read it"
        text="Mark a post as must read. You see how many people confirmed, and who still has to."
        colour="#EFC4AE"
        picture={{
          file: "c-must.webp",
          width: 1000,
          height: 260,
          alt: "A must-read post, 18 of 25 confirmed",
        }}
        flipped
      />
      <Rise className="wide" style={illustrationStyle({ marginTop: "clamp(56px,8vw,120px)" })}>
        <h2 style={illustrationStyle({ maxWidth: "14em" })}>{"Too long to type? Start a huddle"}</h2>
        <p className="lead mut" style={illustrationStyle({ marginTop: "16px" })}>
          {"The channel becomes a call. People join when they can, and the text stays where it was."}
        </p>
        <div className="plate" style={illustrationStyle({ "--c": "#D3CDF0" })}>
          <ProductPicture
            file="c-huddle.webp"
            width={1100}
            height={107}
            alt="A huddle in the design channel with eight people"
            className="fw"
            style={illustrationStyle({ borderRadius: "99px" })}
          />
        </div>
      </Rise>
    </section>
  );
}
