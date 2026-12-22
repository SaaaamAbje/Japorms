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
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="h-[62%] w-[62%]"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Minimalist hanger + J hook */}
          <path d="M12 5.5a2 2 0 1 1 2 2c0 1.1-2 1.7-2 2.9" />
          <path d="M12 10.4 4.2 15.8a1.2 1.2 0 0 0 .7 2.2h14.2a1.2 1.2 0 0 0 .7-2.2L12 10.4Z" />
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
