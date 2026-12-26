import { useEffect, useRef, useState, type ReactElement } from "react";

/**
 * Last inside a scrolling popup body: a soft fade over its bottom edge while there is more below.
 * An observer rather than CSS alone, since not every browser we serve ties a style to the scroll.
 */
export function MoreBelow(): ReactElement {
  const end = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  useEffect(() => {
    const mark = end.current;
    // With no observer there is no fade, which is better than one left over the last line.
    if (!mark || typeof IntersectionObserver === "undefined") return;
    const watch = new IntersectionObserver(
      (entries) => {
        setMore(entries.at(-1)?.isIntersecting === false);
      },
      // The last few pixels are the empty part of a line: zoom or a late font can leave them below.
      { root: mark.parentElement, rootMargin: "0px 0px 8px" },
    );
    watch.observe(mark);
    return () => {
      watch.disconnect();
    };
  }, []);
  return (
    <>
      <div ref={end} className="-mt-px h-px" />
      <div
        aria-hidden="true"
        data-fade
        data-more={more || undefined}
        className="pointer-events-none sticky bottom-0 -mt-8 h-8 bg-linear-to-t from-surface to-transparent opacity-0 data-more:opacity-100 motion-safe:transition-opacity motion-safe:duration-(--wp-motion-duration-leave)"
      />
    </>
  );
}
