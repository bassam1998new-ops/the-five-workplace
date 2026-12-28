import type { ReactElement } from "react";
import Link from "next/link";
import { OfficeWalkExample } from "../examples/OfficeWalkExample";
import { ProductPicture } from "../ProductPicture";
import { Rise } from "../../rise";
import { SectionHeading } from "../ProductParts";
import { SiteDrawing } from "../shared/SiteDrawing";
import { illustrationStyle } from "../style";

export function WalkAround(): ReactElement {
  return (
    <section className="w">
      <SectionHeading
        title="This is the office on your screen"
        lead="Walk up to someone and you can hear each other. Knock when a door is closed."
      />
      <Rise>
        <OfficeWalkExample>
          <ProductPicture
            file="world.webp"
            width={1980}
            height={1230}
            alt="An office floor seen from above: desks, a meeting room, focus booths, a lounge and a garden"
          />
        </OfficeWalkExample>
      </Rise>
      <p style={illustrationStyle({ marginTop: "26px" })}>
        <Link className="go2" href="/office">
          {"More about the office and calls "}
          <SiteDrawing name="arrow" />
        </Link>
      </p>
    </section>
  );
}
