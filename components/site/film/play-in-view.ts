/**
 * A browser may refuse to start a film, for example an iPhone on low power, and it cancels a start
 * that a pause overtakes. Both leave a still picture; any other failure is a real one.
 */
function allowRefusal(error: unknown): void {
  if (error instanceof DOMException && ["AbortError", "NotAllowedError"].includes(error.name)) return;
  throw error;
}

/** Plays the film only while it can be seen, and never for someone who asked for less motion. */
export function playInView(video: HTMLVideoElement): () => void {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let onScreen = false;
  const update = (): void => {
    if (onScreen && !calm.matches && !document.hidden) video.play().catch(allowRefusal);
    else video.pause();
  };
  const observer = new IntersectionObserver((entries) => {
    onScreen = entries.at(-1)?.isIntersecting ?? onScreen;
    update();
  });

  observer.observe(video);
  calm.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  return () => {
    observer.disconnect();
    calm.removeEventListener("change", update);
    document.removeEventListener("visibilitychange", update);
  };
}
