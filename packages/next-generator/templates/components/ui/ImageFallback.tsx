"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

export default function ImageFallback({
  src,
  alt = "",
  fallbackSrc,
  className,
  width,
  height,
  ...rest
}: Omit<ImageProps, "src" | "alt" | "onError"> & {
  src: string;
  alt?: string;
  fallbackSrc: string;
}): React.JSX.Element {
  const [source, setSource] = useState(src);

  return (
    <Image
      {...rest}
      src={source}
      alt={alt}
      width={width}
      height={height}
      className={className}
      onError={() => {
        setSource(fallbackSrc);
      }}
    />
  );
}
