import type { ReactElement } from "react";
import { ProductPicture } from "../ProductPicture";
import { Rise } from "../../rise";
import { SectionHeading } from "../ProductParts";
import { SiteDrawing } from "../shared/SiteDrawing";

const FACES = ["Lina", "Omar", "Sara", "Daniel"] as const;
const CONTROLS = ["microphone", "camera", "screenShare", "raisedHand"] as const;

function Faces(): ReactElement {
  return (
    <div className="cf">
      {FACES.map((name) => (
        <div key={name} className={name === "Lina" ? "on" : undefined}>
          <ProductPicture
            file={`face-${name.toLowerCase()}.webp`}
            width={640}
            height={358}
            alt=""
            sizes="(max-width: 860px) 45vw, 360px"
          />
          <i>{name}</i>
          {name === "Sara" && (
            <em>
              <SiteDrawing name="raisedHand" />
            </em>
          )}
        </div>
      ))}
    </div>
  );
}

function CallControls(): ReactElement {
  return (
    <div className="cb">
      {CONTROLS.map((icon) => (
        <span key={icon}>
          <SiteDrawing name={icon} />
        </span>
      ))}
      <span className="lvb">Leave</span>
    </div>
  );
}

export function CallIllustration(): ReactElement {
  return (
    <section className="band w">
      <SectionHeading
        title="Video calls and screen sharing in the same office"
        lead="Share a screen, raise a hand, and let Dina take the notes. After the call, the notes are shared with the people who took part."
      />
      <Rise
        className="call"
        role="img"
        aria-label="A video call: Lina shares the project page, Omar and Daniel listen, Sara raises her hand and Dina takes notes"
      >
        <div className="ch">
          <b>Weekly sync</b>
          <span>Dina is taking notes</span>
        </div>
        <div className="cs">
          <ProductPicture file="s-work.webp" width={2000} height={1194} alt="" />
          <i>Lina is sharing</i>
        </div>
        <Faces />
        <CallControls />
      </Rise>
    </section>
  );
}
