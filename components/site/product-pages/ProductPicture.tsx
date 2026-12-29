import Image from "next/image";
import type { CSSProperties, ReactElement } from "react";

export interface Picture {
  readonly file: string;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
}

interface PictureProps extends Picture {
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly eager?: boolean;
  readonly sizes?: string;
}

export function ProductPicture({
  file,
  width,
  height,
  alt,
  className,
  style,
  eager = false,
  sizes = "(max-width: 860px) 100vw, 1240px",
}: PictureProps): ReactElement {
  return (
    <Image
      src={`/site/media/${file}`}
      width={width}
      height={height}
      alt={alt}
      className={className}
      style={style}
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
    />
  );
}
