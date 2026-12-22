"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function triggerHaptic(ms = 10) {
  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(ms);
    } catch {
      // Haptics unavailable on this device
    }
  }
}

/**
 * Subtle 3D tilt card driven by pointer position with soft glare highlight.
 */
export function TiltCard({
  children,
  className,
  maxTilt = 4,
  glare = true,
}: {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  glare?: boolean;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [style, setStyle] = React.useState<React.CSSProperties>({});
  const [glarePos, setGlarePos] = React.useState({ x: 50, y: 50, opacity: 0 });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (prefersReducedMotion() || !ref.current) return;
    if (e.pointerType === "touch") return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * maxTilt * 2;
    const rotateX = (0.5 - py) * maxTilt * 2;

    setStyle({
      transform: `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-1px)`,
      transition: "transform 110ms ease-out",
    });
    if (glare) {
      setGlarePos({ x: px * 100, y: py * 100, opacity: 0.14 });
    }
  }

  function handlePointerLeave() {
    setStyle({
      transform: "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)",
      transition: "transform 340ms cubic-bezier(0.22, 1, 0.36, 1)",
    });
    setGlarePos((prev) => ({ ...prev, opacity: 0 }));
  }

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={style}
      className={cn("relative will-change-transform", className)}
    >
      {children}
      {glare ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
          style={{
            opacity: glarePos.opacity,
            background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgba(255,255,255,0.75), transparent 60%)`,
          }}
        />
      ) : null}
    </div>
  );
}

/**
 * Subtle magnetic pull gesture wrapper for primary actions on desktop pointers.
 */
export function MagneticWrap({
  children,
  className,
  strength = 0.18,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = React.useState({ x: 0, y: 0, active: false });

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (prefersReducedMotion() || e.pointerType === "touch" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    setOffset({
      x: Math.max(-7, Math.min(7, dx * strength)),
      y: Math.max(-5, Math.min(5, dy * strength)),
      active: true,
    });
  }

  function handlePointerLeave() {
    setOffset({ x: 0, y: 0, active: false });
  }

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn("inline-flex", className)}
      style={{
        transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)`,
        transition: offset.active
          ? "transform 90ms ease-out"
          : "transform 340ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      {children}
    </div>
  );
}

/**
 * Horizontal swipe-to-act card using Pointer Events (touch swipe + mouse drag).
 */
export function SwipeActionCard({
  children,
  onSwipeRight,
  onSwipeLeft,
  rightLabel = "Edit",
  leftLabel = "Delete",
  rightColor = "bg-olive text-white",
  leftColor = "bg-rust text-white",
  rightIcon,
  leftIcon,
  className,
  threshold = 88,
}: {
  children: React.ReactNode;
  onSwipeRight?: () => void;
  onSwipeLeft?: () => void;
  rightLabel?: string;
  leftLabel?: string;
  rightColor?: string;
  leftColor?: string;
  rightIcon?: React.ReactNode;
  leftIcon?: React.ReactNode;
  className?: string;
  threshold?: number;
}) {
  const startX = React.useRef<number | null>(null);
  const startY = React.useRef<number | null>(null);
  const axisLock = React.useRef<"x" | "y" | null>(null);
  const armed = React.useRef<"left" | "right" | null>(null);

  const [offsetX, setOffsetX] = React.useState(0);
  const [dragging, setDragging] = React.useState(false);

  function reset() {
    startX.current = null;
    startY.current = null;
    axisLock.current = null;
    armed.current = null;
    setDragging(false);
    setOffsetX(0);
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement | null;
    if (target?.closest("button, a, input, select, textarea")) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;

    startX.current = e.clientX;
    startY.current = e.clientY;
    axisLock.current = null;
    armed.current = null;
    setDragging(true);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (startX.current === null || startY.current === null) return;
    const dx = e.clientX - startX.current;
    const dy = e.clientY - startY.current;

    if (!axisLock.current) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      axisLock.current = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (axisLock.current === "x") {
        e.currentTarget.setPointerCapture(e.pointerId);
      }
    }

    if (axisLock.current !== "x") return;

    const raw =
      (dx > 0 && !onSwipeRight) || (dx < 0 && !onSwipeLeft) ? dx * 0.15 : dx;
    const clamped =
      Math.abs(raw) > threshold
        ? Math.sign(raw) * (threshold + (Math.abs(raw) - threshold) * 0.25)
        : raw;

    if (clamped >= threshold && onSwipeRight && armed.current !== "right") {
      armed.current = "right";
      triggerHaptic(12);
    } else if (clamped <= -threshold && onSwipeLeft && armed.current !== "left") {
      armed.current = "left";
      triggerHaptic(12);
    } else if (Math.abs(clamped) < threshold) {
      armed.current = null;
    }

    setOffsetX(clamped);
  }

  function handlePointerEnd() {
    const currentOffset = offsetX;
    reset();

    if (currentOffset >= threshold && onSwipeRight) {
      onSwipeRight();
    } else if (currentOffset <= -threshold && onSwipeLeft) {
      onSwipeLeft();
    }
  }

  const revealProgress = Math.min(1, Math.abs(offsetX) / threshold);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-lg border border-line bg-surface shadow-[0_1px_2px_rgba(36,36,36,0.03)]",
        className,
      )}
    >
      {offsetX > 0 && onSwipeRight ? (
        <div
          className={cn(
            "absolute inset-y-0 left-0 flex w-full items-center justify-start gap-2 pl-5 text-xs font-medium tracking-wide",
            rightColor,
          )}
        >
          <span
            style={{
              transform: `scale(${0.9 + revealProgress * 0.18})`,
              transition: "transform 100ms ease-out",
            }}
            className="inline-flex items-center gap-1.5"
          >
            {rightIcon}
            {rightLabel}
          </span>
        </div>
      ) : null}

      {offsetX < 0 && onSwipeLeft ? (
        <div
          className={cn(
            "absolute inset-y-0 right-0 flex w-full items-center justify-end gap-2 pr-5 text-xs font-medium tracking-wide",
            leftColor,
          )}
        >
          <span
            style={{
              transform: `scale(${0.9 + revealProgress * 0.18})`,
              transition: "transform 100ms ease-out",
            }}
            className="inline-flex items-center gap-1.5"
          >
            {leftLabel}
            {leftIcon}
          </span>
        </div>
      ) : null}

      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={reset}
        style={{
          transform: `translate3d(${offsetX}px, 0, 0)`,
          transition: dragging
            ? "none"
            : "transform 300ms cubic-bezier(0.22, 1, 0.36, 1)",
          touchAction: "pan-y",
        }}
        className="relative bg-surface will-change-transform select-none"
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Kinetic horizontal drag-scroll rail for category filters.
 */
export function DragScrollRail({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const state = React.useRef({ down: false, startX: 0, scrollLeft: 0 });

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "touch" || !ref.current) return;
    state.current = {
      down: true,
      startX: e.clientX,
      scrollLeft: ref.current.scrollLeft,
    };
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!state.current.down || !ref.current) return;
    const dx = e.clientX - state.current.startX;
    ref.current.scrollLeft = state.current.scrollLeft - dx;
  }

  function onPointerUp() {
    state.current.down = false;
  }

  return (
    <div
      ref={ref}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
      className={cn(
        "no-scrollbar flex cursor-grab items-center gap-2 overflow-x-auto py-1 active:cursor-grabbing",
        className,
      )}
    >
      {children}
    </div>
  );
}
