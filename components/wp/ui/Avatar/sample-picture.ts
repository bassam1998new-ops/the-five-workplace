import { wpTokens } from "../../../../lib/wp/design/generated/tokens";

const { room, signal } = wpTokens.color;

const drawing = `<svg xmlns="http://www.w3.org/2000/svg" width="88" height="88" viewBox="0 0 88 88"><rect width="88" height="88" fill="${room["team-desks"]}"/><circle cx="60" cy="28" r="12" fill="${signal.butter}"/><path d="M0 88V62l26-20 24 22 16-12 22 18v18Z" fill="${signal.ink}"/></svg>`;

/** Stories only: a drawing of our own, so no story shows a real person. */
export const SAMPLE_PICTURE = `data:image/svg+xml,${encodeURIComponent(drawing)}`;
export const BROKEN_PICTURE = "data:image/png;base64,AAAA";
