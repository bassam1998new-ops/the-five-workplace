/**
 * A browser may refuse to start a film, for example an iPhone on low power, and it cancels a start
 * that a pause overtakes. Both leave a still picture; any other failure is a real one.
 */
function allowRefusal(error: unknown): void {
  if (error instanceof DOMException && ["AbortError", "NotAllowedError"].includes(error.name)) return;
  throw error;
}

interface SaveDataConnection extends EventTarget {
  readonly saveData?: boolean;
}

/** Plays a visible film only when both motion and data preferences allow it. */
export function playInView(video: HTMLVideoElement): () => void {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const reducedData = matchMedia("(prefers-reduced-data: reduce)");
  const connection = (navigator as Navigator & { readonly connection?: SaveDataConnection }).connection;
  let onScreen = false;
  const update = (): void => {
    const dataAllowed = !reducedData.matches && connection?.saveData !== true;
    if (onScreen && !calm.matches && dataAllowed && !document.hidden) video.play().catch(allowRefusal);
    else video.pause();
  };
  if (typeof IntersectionObserver === "undefined")
    return () => {
      video.pause();
    };
  const observer = new IntersectionObserver(
    (entries) => {
      onScreen = entries.at(-1)?.isIntersecting ?? onScreen;
      update();
    },
    { threshold: 0.2 },
  );

  observer.observe(video);
  calm.addEventListener("change", update);
  reducedData.addEventListener("change", update);
  connection?.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  return () => {
    observer.disconnect();
    calm.removeEventListener("change", update);
    reducedData.removeEventListener("change", update);
    connection?.removeEventListener("change", update);
    document.removeEventListener("visibilitychange", update);
    video.pause();
  };
}
