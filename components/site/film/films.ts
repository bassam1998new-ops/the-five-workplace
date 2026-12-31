interface FilmSource {
  readonly src: string;
  readonly type: "video/mp4" | "video/webm";
  /** Phones get their own cut of the film. */
  readonly media?: string;
}

export interface FilmFiles {
  readonly poster: string;
  readonly height: number;
  /** What happens in the film, for people who cannot see it. */
  readonly label: string;
  /** The browser plays the first one that fits. */
  readonly sources: readonly FilmSource[];
}

const MEDIA = "/site/media";
const PHONE = "(max-width:600px)";

const heroFilm = (file: string, label: string): FilmFiles => ({
  poster: `${MEDIA}/${file}.jpg`,
  height: 900,
  label,
  sources: [
    { src: `${MEDIA}/${file}-phone.mp4`, type: "video/mp4", media: PHONE },
    { src: `${MEDIA}/${file}.mp4`, type: "video/mp4" },
  ],
});

const cardFilm = (file: string, label: string): FilmFiles => ({
  poster: `${MEDIA}/${file}.jpg`,
  height: 860,
  label,
  sources: [
    { src: `${MEDIA}/${file}-phone.webm`, type: "video/webm", media: PHONE },
    { src: `${MEDIA}/${file}.webm`, type: "video/webm" },
  ],
});

export type HeroFilmName = "office" | "chat" | "work" | "dina" | "agents" | "reports";

export const HERO_FILMS: Readonly<Record<HeroFilmName, FilmFiles>> = {
  office: {
    poster: `${MEDIA}/v-live.jpg`,
    height: 900,
    label:
      "The Five Workplace in use: you walk over to colleagues and start talking, knock on the meeting room, join the meeting while Dina takes notes, save a decision in chat, book a room from a task and approve an agent’s work",
    sources: [
      { src: `${MEDIA}/v-live-phone.mp4`, type: "video/mp4", media: PHONE },
      { src: `${MEDIA}/v-live-phone.webm`, type: "video/webm", media: PHONE },
      { src: `${MEDIA}/v-live.mp4`, type: "video/mp4" },
      { src: `${MEDIA}/v-live.webm`, type: "video/webm" },
    ],
  },
  chat: heroFilm(
    "r-chat",
    "The chat in use: a message is saved as a decision, a reply is sent, a must-read post is confirmed and Dina sums up what was missed",
  ),
  work: heroFilm(
    "r-work",
    "Projects in use: a project is opened, a task is moved to Build, another is ticked off, and three new tasks are handed out to the team",
  ),
  dina: heroFilm(
    "r-dina",
    "Dina in use: she sums up a channel, plans the day and adds three suggestions to it",
  ),
  agents: heroFilm(
    "r-agents",
    "The agents’ room in use: a job is typed and given to Nova, she says when it will be ready, and Atlas gets permission to go on",
  ),
  reports: heroFilm(
    "r-reports",
    "Reports in use: the report changes from everyone to Maya, then answers why a project is behind",
  ),
};

export type CardFilmName = "chat" | "work" | "reports";

export const CARD_FILMS: Readonly<Record<CardFilmName, FilmFiles>> = {
  chat: cardFilm("v-chat", "Chat in use: saving a decision and confirming a post"),
  work: cardFilm("v-work", "Projects in use: booking a room and closing a task"),
  reports: cardFilm("v-reports", "Reports in use: changing a report from everyone to one project"),
};
