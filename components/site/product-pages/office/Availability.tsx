import type { ReactElement } from "react";
import { ProductPicture } from "../ProductPicture";
import { Rise } from "../../rise";
import { SectionHeading } from "../ProductParts";
import { illustrationStyle } from "../style";

export function Availability(): ReactElement {
  return (
    <section className="w">
      <SectionHeading
        title="Show when you are free and when you are in focus"
        lead="Your status shows when you are free. Room access is separate."
      />
      <Rise as="ul" className="moods">
        <li style={illustrationStyle({ "--c": "#CBE9D3" })}>
          <ProductPicture
            file="f-sofa.webp"
            width={419}
            height={328}
            alt=""
            sizes="(max-width: 860px) 45vw, 360px"
          />
          <h3>Available</h3>
          <p>{"People know you are open to a conversation."}</p>
        </li>
        <li style={illustrationStyle({ "--c": "#D3CDF0" })}>
          <ProductPicture
            file="f-booth.webp"
            width={260}
            height={405}
            alt=""
            sizes="(max-width: 860px) 45vw, 360px"
          />
          <h3>{"In focus"}</h3>
          <p>{"Ordinary alerts wait until you are back."}</p>
        </li>
        <li style={illustrationStyle({ "--c": "#F3CF76" })}>
          <ProductPicture
            file="f-table.webp"
            width={457}
            height={345}
            alt=""
            sizes="(max-width: 860px) 45vw, 360px"
          />
          <h3>{"In a call"}</h3>
          <p>{"Your status changes automatically during a call."}</p>
        </li>
        <li style={illustrationStyle({ "--c": "#EFC4AE" })}>
          <ProductPicture
            file="f-coffee.webp"
            width={306}
            height={374}
            alt=""
            sizes="(max-width: 860px) 45vw, 360px"
          />
          <h3>{"Away"}</h3>
          <p>{"Your desk says when you are back."}</p>
        </li>
      </Rise>
    </section>
  );
}
