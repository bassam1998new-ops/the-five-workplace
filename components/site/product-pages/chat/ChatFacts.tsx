import type { ReactElement } from "react";
import { FactGrid } from "../ProductParts";
import { illustrationStyle } from "../style";

export function ChatFacts(): ReactElement {
  return (
    <section className="w" style={illustrationStyle({ paddingBottom: "clamp(72px,9vw,136px)" })}>
      <FactGrid
        facts={[
          { title: "Voice messages", text: "Listen, or read the text." },
          { title: "Threads", text: "Side talks stay beside the message." },
          { title: "Send later", text: "Write at night, deliver in the morning." },
          { title: "Polls", text: "Ask once and see the answer in the channel." },
          { title: "Quiet hours", text: "Alerts wait until you are back." },
          { title: "Dina in any chat", text: "Type @Dina to get a summary or find a time." },
        ]}
      />
    </section>
  );
}
