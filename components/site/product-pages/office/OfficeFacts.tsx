import type { ReactElement } from "react";
import { FactGrid } from "../ProductParts";

export function OfficeFacts(): ReactElement {
  return (
    <section className="band w">
      <FactGrid
        facts={[
          { title: "Guests", text: "Invite a client to one room, with an end date." },
          { title: "List view", text: "The whole office as a plain list, for days you prefer to read." },
          { title: "Status with a time", text: "Say when you are back, and it clears itself." },
          { title: "Day and night look", text: "Switch the whole office with one click." },
          { title: "Screen sharing", text: "Show a screen while faces stay on the side." },
          { title: "Recordings, soon", text: "Keep a call to watch later, on Pro and Business." },
        ]}
      />
    </section>
  );
}
