"use client";

import type { ReactElement } from "react";
import "../site.css";
import styles from "./film.module.css";
import { CARD_FILMS, HERO_FILMS, type CardFilmName, type FilmFiles, type HeroFilmName } from "./films";
import { playInView } from "./play-in-view";

function Video({ film }: { readonly film: FilmFiles }): ReactElement {
  return (
    <video
      ref={playInView}
      className={styles["video"]}
      poster={film.poster}
      width={1440}
      height={film.height}
      muted
      loop
      playsInline
      // Playing loads it, so someone who only gets the still picture never downloads the film.
      preload="none"
      aria-label={film.label}
    >
      {film.sources.map((source) => (
        <source key={source.src} {...source} />
      ))}
    </video>
  );
}

/** The film beside the title of a product page. Its parent is the page's coloured header. */
export function HeroFilm({ name }: { readonly name: HeroFilmName }): ReactElement {
  return (
    <div className={styles["hero"]}>
      <Video film={HERO_FILMS[name]} />
    </div>
  );
}

interface CardFilmProps {
  readonly name: CardFilmName;
  /** For the card that takes the whole row, with its words beside the film. */
  readonly wide?: boolean;
}

/** The film in a card on Home, running off the card's edge. On phones it shows only where things happen. */
export function CardFilm({ name, wide = false }: CardFilmProps): ReactElement {
  return (
    <div className={styles["card"]} data-film={name} data-wide={wide}>
      <Video film={CARD_FILMS[name]} />
    </div>
  );
}
