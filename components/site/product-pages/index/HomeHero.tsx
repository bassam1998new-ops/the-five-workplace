import type { ReactElement } from "react";
import { CompanyName } from "../../company-name";
import { HomeOfficeScene } from "../examples/HomeOfficeScene";
import { ProductPicture } from "../ProductPicture";
import { SiteDrawing } from "../shared/SiteDrawing";
import { illustrationStyle } from "../style";

export function HomeHero(): ReactElement {
  return (
    <header className="home" id="home">
      <div className="w">
        <h1>{"One office for your people and your AI agents"}</h1>
        <p className="lead">
          {
            "A virtual office where you walk over to talk, plan the work together, and leave the rest to the agents when you go home."
          }
        </p>
        <CompanyName id="co-top" className="home-company-form" />
      </div>
      <HomeOfficeScene>
        <ProductPicture
          file="big.webp"
          width={2400}
          height={1350}
          alt="A whole office seen from above: people and clay AI agents at the desks, in the meeting room, the kitchen, the lounge and the garden"
          eager
        />
        <i className="ball"></i>
        <span
          className="tag"
          style={illustrationStyle({ "--k": "0", left: "35.1%", top: "57.6%" })}
          title="Claude"
        >
          <SiteDrawing name="claude" />
        </span>
        <span
          className="tag"
          style={illustrationStyle({ "--k": "1", left: "30.8%", top: "65.2%" })}
          title="ChatGPT"
        >
          <SiteDrawing name="chatgpt" />
        </span>
        <span
          className="tag"
          style={illustrationStyle({ "--k": "2", left: "45%", top: "62.2%" })}
          title="Gemini"
        >
          <SiteDrawing name="gemini" />
        </span>
        <span
          className="tag"
          style={illustrationStyle({ "--k": "3", left: "21.6%", top: "51.4%" })}
          title="Dina"
        >
          <SiteDrawing name="dina" />
        </span>
      </HomeOfficeScene>
    </header>
  );
}
