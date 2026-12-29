import type { ReactElement } from "react";
import splitGrid from "../../split-intro-grid.module.css";
import { ProductPicture } from "../ProductPicture";

export function PhoneScreens(): ReactElement {
  return (
    <section className="ph pan">
      <div className="w pd">
        <ul className={`ph3 ${String(splitGrid["splitIntro"])}`}>
          <li>
            <ProductPicture
              file="p-today.webp"
              width={700}
              height={1518}
              alt="Phone screen: today, with an agent’s work to approve"
              sizes="(max-width: 860px) 45vw, 360px"
            />
            <h3>{"Start with what needs you"}</h3>
            <p>{"Approve an agent’s work and see the next meeting before the coffee is ready."}</p>
          </li>
          <li>
            <ProductPicture
              file="p-office.webp"
              width={700}
              height={1518}
              alt="Phone screen: the office map with the people in it"
              sizes="(max-width: 860px) 45vw, 360px"
            />
            <h3>{"See who is in"}</h3>
            <p>{"Press a room to walk there. Your voice comes with you."}</p>
          </li>
          <li>
            <ProductPicture
              file="p-chat.webp"
              width={700}
              height={1518}
              alt="Phone screen: chats and channels"
              sizes="(max-width: 860px) 45vw, 360px"
            />
            <h3>{"Answer in a second"}</h3>
            <p>{"Swipe to reply, hold to talk, and turn a message into a task."}</p>
          </li>
        </ul>
      </div>
    </section>
  );
}
