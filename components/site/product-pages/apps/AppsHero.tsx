import type { ReactElement } from "react";
import { ProductPicture } from "../ProductPicture";
import { StoreBadges } from "../../footer/StoreBadges";
import { illustrationStyle } from "../style";

export function AppsHero(): ReactElement {
  return (
    <header className="ph2" style={illustrationStyle({ "--c": "#EFC4AE", "--x": "10vw", "--wd": "100vw" })}>
      <ProductPicture
        file="phone.webp"
        width={1920}
        height={1080}
        alt="A clay phone with a small office growing out of its screen"
        eager
      />
      <div className="w">
        <div className="c">
          <h1>{"The office comes with you"}</h1>
          <p className="lead">{"iPhone and Android apps made for one hand."}</p>
          <div className="st2">
            <StoreBadges />
          </div>
        </div>
      </div>
    </header>
  );
}
