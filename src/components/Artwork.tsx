"use client";

import Image from "next/image";
import { useState } from "react";
import { Disc3 } from "lucide-react";
import { getInitials } from "@/lib/format";

interface ArtworkProps {
  src: string | null | undefined;
  alt: string;
  size?: number;
  fill?: boolean;
  rounded?: "full" | "xl" | "lg" | "md" | "none";
  className?: string;
}

const ROUNDED_MAP = {
  full: "rounded-full",
  xl: "rounded-2xl",
  lg: "rounded-xl",
  md: "rounded-lg",
  none: "rounded-none",
} as const;

export function Artwork({
  src,
  alt,
  size = 64,
  fill = false,
  rounded = "lg",
  className = "",
}: ArtworkProps) {
  const [failed, setFailed] = useState(false);
  const radiusClass = ROUNDED_MAP[rounded];
  const sizeStyle = fill ? undefined : { width: size, height: size };

  if (!src || failed) {
    return (
      <div
        aria-label={alt}
        style={sizeStyle}
        className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-white/10 bg-gradient-to-br from-white/10 via-white/5 to-transparent text-xs font-semibold text-white/70 ${fill ? "h-full w-full" : ""} ${radiusClass} ${className}`}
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
      style={sizeStyle}
      className={`shrink-0 object-cover border border-white/10 bg-white/5 ${fill ? "h-full w-full" : ""} ${radiusClass} ${className}`}
    />
  );
}
