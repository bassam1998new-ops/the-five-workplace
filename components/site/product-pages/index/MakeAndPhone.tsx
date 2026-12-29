import type { ReactElement } from "react";
import Link from "next/link";
import { ProductPicture } from "../ProductPicture";
import { Rise } from "../../rise";
import { SectionHeading } from "../ProductParts";
import { SiteDrawing } from "../shared/SiteDrawing";
import { StoreBadges } from "../../footer/StoreBadges";
import { illustrationStyle } from "../style";

const FURNITURE = [
  { file: "f-books.webp", width: 298, height: 401, left: 38, top: 17, span: 10.5 },
  { file: "f-board.webp", width: 337, height: 403, left: 66, top: 20, span: 11.2 },
  { file: "f-table.webp", width: 457, height: 345, left: 53, top: 40, span: 21 },
  { file: "f-desk.webp", width: 411, height: 377, left: 26, top: 44, span: 15.2 },
  { file: "f-booth.webp", width: 260, height: 405, left: 13, top: 50, span: 12 },
  { file: "f-sofa.webp", width: 419, height: 328, left: 42, top: 72, span: 14.7 },
  { file: "f-plant.webp", width: 311, height: 392, left: 80, top: 42, span: 6.3 },
  { file: "f-coffee.webp", width: 306, height: 374, left: 70, top: 62, span: 9 },
  { file: "f-lamp.webp", width: 156, height: 385, left: 28, top: 66, span: 5.2 },
] as const;

const PHONES = [
  { file: "p-office.webp", alt: "Phone screen: the office map with the people in it" },
  { file: "p-today.webp", alt: "Phone screen: today, with an agent’s work to approve" },
  { file: "p-chat.webp", alt: "Phone screen: chats and channels" },
] as const;

function FloorPreview(): ReactElement {
  return (
    <div className="floor" id="floor">
      <SiteDrawing name="officeFloor" />
      {FURNITURE.map(({ file, width, height, left, top, span }, index) => (
        <span
          key={file}
          className="it"
          style={illustrationStyle({
            "--k": index,
            left: `${String(left)}%`,
            top: `${String(top)}%`,
            width: `${String(span)}%`,
            zIndex: top,
          })}
        >
          <ProductPicture file={file} width={width} height={height} alt="" sizes="120px" />
        </span>
      ))}
    </div>
  );
}

function PhonePreview(): ReactElement {
  return (
    <section className="ph pan">
      <div className="w pd phg">
        <Rise>
          <h2>The whole office fits in your pocket</h2>
          <p className="lead">Approve an agent’s work, join a call or walk to a room with one hand.</p>
          <div className="st2">
            <StoreBadges />
          </div>
          <p style={illustrationStyle({ marginTop: "14px" })}>
            <Link className="go2" href="/apps">
              What the app can do <SiteDrawing name="arrow" />
            </Link>
          </p>
        </Rise>
        <div className="phones">
          {PHONES.map((phone) => (
            <ProductPicture
              key={phone.file}
              {...phone}
              width={700}
              height={1518}
              sizes="(max-width: 860px) 32vw, 180px"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export function MakeAndPhone(): ReactElement {
  return (
    <div className="pair">
      <section className="make pan">
        <div className="w pd mkg">
          <SectionHeading
            title="Make it look like your company"
            lead="Start from a ready floor, then change the rooms, the colours and the furniture until it feels like yours."
            rise={false}
          />
          <FloorPreview />
        </div>
      </section>
      <PhonePreview />
    </div>
  );
}
