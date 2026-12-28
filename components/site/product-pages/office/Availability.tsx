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
        lead="Your status tells the office who can call, what waits and whether your door is open."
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
          <h3>{"Free"}</h3>
          <p>{"Anyone can call or walk in. Messages arrive at once."}</p>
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
          <p>{"Messages wait. Only people you picked can call."}</p>
        </li>
        <li style={illustrationStyle({ "--c": "#F3CF76" })}>
          <ProductPicture
            file="f-table.webp"
            width={457}
            height={345}
            alt=""
            sizes="(max-width: 860px) 45vw, 360px"
          />
          <h3>{"In a meeting"}</h3>
          <p>{"The door is locked. People can knock."}</p>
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
