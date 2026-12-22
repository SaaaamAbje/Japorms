import * as React from "react";
import { cn } from "@/lib/utils";

export function JapormsLogo({
  size = "md",
  showWordmark = true,
  inverted = false,
  className,
}: {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  inverted?: boolean;
  className?: string;
}) {
  const boxSize =
    size === "sm" ? "h-7 w-7" : size === "lg" ? "h-10 w-10" : "h-8 w-8";
  const textSize =
    size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-lg border",
          inverted
            ? "border-white/25 bg-white/15 text-white"
            : "border-olive bg-olive text-white",
          boxSize,
        )}
      >
        <svg
          viewBox="0 0 100 100"
          fill="none"
          aria-hidden="true"
          className="h-[68%] w-[68%]"
        >
          {/* Top cornice of right cabinet */}
          <rect x="52" y="14" width="38" height="7" rx="3.5" fill="currentColor" />
          {/* Left door */}
          <path
            d="M55 23h14v61H55V23Z"
            fill="currentColor"
          />
          {/* Right door */}
          <path
            d="M73 23h14v58a3 3 0 0 1-3 3H73V23Z"
            fill="currentColor"
          />
          {/* Upper hanging rail */}
          <rect x="10" y="29" width="46" height="6" rx="3" fill="currentColor" />
          {/* 6 hanging hooks */}
          <rect x="14.5" y="34" width="3" height="7.5" rx="1.5" fill="currentColor" />
          <rect x="21.5" y="34" width="3" height="7.5" rx="1.5" fill="currentColor" />
          <rect x="28.5" y="34" width="3" height="7.5" rx="1.5" fill="currentColor" />
          <rect x="35.5" y="34" width="3" height="7.5" rx="1.5" fill="currentColor" />
          <rect x="42.5" y="34" width="3" height="7.5" rx="1.5" fill="currentColor" />
          <rect x="49.5" y="34" width="3" height="7.5" rx="1.5" fill="currentColor" />
          {/* Lower base drawer unit */}
          <rect x="10" y="62" width="48" height="22" rx="4" fill="currentColor" />
          <rect x="45" y="62" width="14" height="22" fill="currentColor" />
          {/* Cutout handles (using background color via mask-like knockout) */}
          <rect x="60.5" y="45" width="3" height="10" rx="1.5" fill="#78836A" />
          <rect x="78.5" y="45" width="3" height="10" rx="1.5" fill="#78836A" />
          <rect x="16" y="67.5" width="11" height="2.8" rx="1.4" fill="#78836A" />
          <rect x="39" y="67.5" width="11" height="2.8" rx="1.4" fill="#78836A" />
        </svg>
      </span>
      {showWordmark ? (
        <span className="flex items-baseline gap-2">
          <span
            className={cn(
              "font-serif font-semibold tracking-tight",
              textSize,
              inverted ? "text-white" : "text-ink",
            )}
          >
            Japorms
          </span>
        </span>
      ) : null}
    </span>
  );
}
