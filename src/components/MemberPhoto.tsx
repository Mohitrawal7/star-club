"use client";

import Image from "next/image";
import { useState } from "react";

import { defaultMemberPhoto } from "./memberPhotoPath";

/** A square member picture. Shows the neutral silhouette when there is no photo, or if the photo cannot load. */
export default function MemberPhoto({ src, name, size = 96 }: { src?: string | null; name: string; size?: number }) {
  const [broken, setBroken] = useState<string>();
  const real = src && src !== broken ? src : undefined;
  return (
    <Image
      className="member-photo"
      src={real ?? defaultMemberPhoto}
      // The silhouette adds nothing to the name beside it, so screen readers skip it.
      alt={real ? `Photo of ${name}` : ""}
      width={size}
      height={size}
      sizes={`${size}px`}
      onError={() => real && setBroken(real)}
    />
  );
}
