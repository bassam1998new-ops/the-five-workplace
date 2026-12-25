"use client";

import Image from "next/image";
import { useState, type ReactElement, type ReactNode } from "react";

interface AvatarPictureProps {
  readonly src: string;
  readonly pixels: number;
  /** What shows until the picture has arrived, and instead of one that never does. */
  readonly children: ReactNode;
}

/** Give it `key={src}`, so a new address starts over after a failure. */
export function AvatarPicture({ src, pixels, children }: AvatarPictureProps): ReactElement {
  const [state, setState] = useState<"loading" | "loaded" | "failed">("loading");

  return (
    <>
      {/* A see-through picture must not have the icon showing behind it. */}
      {state !== "loaded" && children}
      {state !== "failed" && (
        <Image
          src={src}
          alt=""
          width={pixels}
          height={pixels}
          // The address is only known at run time, and the optimiser would need its host listed.
          unoptimized
          className="absolute inset-0 size-full object-cover object-top"
          // next/image also reports "load" for a picture that had already failed, so failure is final.
          onLoad={() => {
            setState((now) => (now === "failed" ? now : "loaded"));
          }}
          // Having this handler makes next/image replay an error from before hydration.
          onError={() => {
            setState("failed");
          }}
        />
      )}
    </>
  );
}
