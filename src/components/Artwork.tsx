"use client";

import Image from "next/image";
import { useState } from "react";
import { Disc3 } from "lucide-react";
import { getInitials } from "@/lib/format";

interface ArtworkProps {
  src: string | null | undefined;
  alt: string;
  size?: number;
  rounded?: "full" | "xl" | "lg" | "md";
  className?: string;
}

const ROUNDED_MAP = {
  full: "rounded-full",
  xl: "rounded-2xl",
  lg: "rounded-xl",
  md: "rounded-lg",
} as const;

export function Artwork({
  src,
  alt,
  size = 64,
  rounded = "lg",
  className = "",
}: ArtworkProps) {
  const [failed, setFailed] = useState(false);
  const radiusClass = ROUNDED_MAP[rounded];

  if (!src || failed) {
    return (
      <div
        aria-label={alt}
        style={{ width: size, height: size }}
        className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-white/10 bg-gradient-to-br from-white/10 via-white/5 to-transparent text-xs font-semibold text-white/70 ${radiusClass} ${className}`}
      >
        <Disc3 className="absolute h-1/2 w-1/2 text-white/10" aria-hidden="true" />
        <span className="relative z-10 font-mono-num tracking-wider">
          {getInitials(alt)}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      unoptimized
      onError={() => setFailed(true)}
      style={{ width: size, height: size }}
      className={`shrink-0 object-cover border border-white/10 bg-white/5 ${radiusClass} ${className}`}
    />
  );
}
