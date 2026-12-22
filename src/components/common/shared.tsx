"use client";

import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal, ModalContent } from "@/components/ui/modal";
import { TiltCard } from "@/components/ui/gestures";
import { cn, getColorHex } from "@/lib/utils";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  tagTone?: "marigold" | "cobalt" | "coral" | "matcha" | "berry";
}) {
  return (
    <div className="flex flex-col gap-5 border-b border-line pb-7 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        {eyebrow ? (
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-olive">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
      ) : null}
    </div>
  );
}

export function MetricTile({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string;
  hint?: string;
  accent?: "navy" | "olive" | "rust" | "cobalt" | "coral" | "matcha" | "marigold" | "berry";
  stickerBg?: string;
}) {
  const valueTone =
    accent === "rust" || accent === "coral"
      ? "text-rust"
      : accent === "olive" || accent === "matcha" || accent === "navy" || accent === "cobalt"
        ? "text-olive"
        : "text-ink";

  return (
    <TiltCard maxTilt={3} className="rounded-lg">
      <div className="h-full rounded-lg border border-line bg-surface p-5 shadow-[0_1px_2px_rgba(36,36,36,0.03)]">
        <p className="text-xs font-medium uppercase tracking-[0.1em] text-ink-muted">
          {label}
        </p>
        <p
          className={cn(
            "mt-2.5 font-serif text-3xl font-semibold tracking-tight tabular-nums",
            valueTone,
          )}
        >
          {value}
        </p>
        {hint ? <p className="mt-1.5 text-xs text-ink-muted">{hint}</p> : null}
      </div>
    </TiltCard>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  primaryAction,
  secondaryAction,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  primaryAction?: React.ReactNode;
  secondaryAction?: React.ReactNode;
  className?: string;
  accentColor?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-line bg-surface/70 px-6 py-16 text-center",
        className,
      )}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg border border-line bg-canvas text-olive">
        <Icon className="h-5 w-5" strokeWidth={1.6} />
      </div>
      <h3 className="font-serif text-xl font-semibold tracking-tight text-ink">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted">
        {description}
      </p>
      {primaryAction || secondaryAction ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {primaryAction}
          {secondaryAction}
        </div>
      ) : null}
    </div>
  );
}

export function ColorDot({
  color,
  size = "sm",
  showLabel = false,
}: {
  color: string;
  size?: "xs" | "sm" | "md";
  showLabel?: boolean;
}) {
  const hex = getColorHex(color);
  const sizeClass =
    size === "xs" ? "h-2.5 w-2.5" : size === "md" ? "h-4 w-4" : "h-3 w-3";
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className={cn(
          "inline-block shrink-0 rounded-full border border-ink/20",
          sizeClass,
        )}
        style={{ backgroundColor: hex }}
      />
      {showLabel ? (
        <span className="text-xs text-ink-muted">{color}</span>
      ) : null}
    </span>
  );
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Delete",
  destructive = true,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => Promise<void> | void;
}) {
  const [busy, setBusy] = React.useState(false);

  async function handleConfirm() {
    setBusy(true);
    try {
      await onConfirm();
      onOpenChange(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent title={title} description={description} maxWidth="max-w-md">
        <div className="flex justify-end gap-2.5 pt-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button
            variant={destructive ? "danger" : "primary"}
            onClick={() => void handleConfirm()}
            disabled={busy}
          >
            {busy ? "Working..." : confirmLabel}
          </Button>
        </div>
      </ModalContent>
    </Modal>
  );
}
