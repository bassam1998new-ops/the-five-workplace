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
              "No. Only people beside you or in the same room can hear you, and only when your microphone is on. In a locked room, nobody outside hears anything."
            }
          </p>
        </details>
        <details>
          <summary>{"Do we need to install anything?"}</summary>
          <p>{"No. The office opens in the browser on any computer."}</p>
        </details>
        <details>
          <summary>{"How many people can join a call?"}</summary>
          <p>{"Up to 4 on Free, and any number on the paid plans."}</p>
        </details>
        <details>
          <summary>{"Can a client visit our office?"}</summary>
          <p>
            {
              "Yes. Invite a guest to one room and choose the day the invitation ends. Guests see only that room."
            }
          </p>
        </details>
      </div>
    </section>
  );
}
