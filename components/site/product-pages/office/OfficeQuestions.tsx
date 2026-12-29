import type { ReactElement } from "react";

export function OfficeQuestions(): ReactElement {
  return (
    <section className="w faq">
      <h2>{"Questions about the virtual office"}</h2>
      <div>
        <details open>
          <summary>{"What is a virtual office?"}</summary>
          <p>
            {
              "It is an online office your whole team opens in the browser. You see who is in, walk to their desk and talk, meet in rooms and work together, wherever each person is."
            }
          </p>
        </details>
        <details>
          <summary>{"How is it different from a video call app?"}</summary>
          <p>
            {
              "A call app starts with a link and a time. Here people are already in the office, so you walk up and talk. Rooms, chat, projects and notes are in the same place."
            }
          </p>
        </details>
        <details>
          <summary>{"Can people hear me all the time?"}</summary>
          <p>
            {
              "No. Nearby sound follows distance and room access when your microphone is on. Check Nearby and your microphone indicator before speaking."
            }
          </p>
        </details>
        <details>
          <summary>{"Do we need to install anything?"}</summary>
          <p>{"No separate desktop installation is needed. The web office opens in a compatible browser."}</p>
        </details>
        <details>
          <summary>{"How many people can join a call?"}</summary>
          <p>{"Up to 4 on Free, and any number on the paid plans."}</p>
        </details>
        <details>
          <summary>{"Can a client join a meeting?"}</summary>
          <p>
            {
              "Yes. Share a meeting link or a link to an explicitly shared item. The link is for that meeting or item, not company membership or a role."
            }
          </p>
        </details>
      </div>
    </section>
  );
}
