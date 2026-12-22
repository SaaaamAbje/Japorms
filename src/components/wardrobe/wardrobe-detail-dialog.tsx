"use client";

import * as React from "react";
import { Pencil, Shirt, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/primitives";
import { Modal, ModalContent } from "@/components/ui/modal";
import { ColorDot } from "@/components/common/shared";
import { CATEGORY_MAP, CONDITION_LABEL_MAP } from "@/lib/constants";
import type { CurrencyCode, WardrobeItem } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";

export function WardrobeDetailDialog({
  item,
  currency,
  open,
  onOpenChange,
  onEdit,
  onDelete,
}: {
  item: WardrobeItem | null;
  currency: CurrencyCode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEdit: (item: WardrobeItem) => void;
  onDelete: (item: WardrobeItem) => void;
}) {
  if (!item) return null;

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <ModalContent
        title={item.name}
        description={`${CATEGORY_MAP[item.category].label} · ${item.subcategory}`}
        maxWidth="max-w-2xl"
      >
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-5">
          <div className="sm:col-span-2">
            <div className="aspect-[4/5] w-full overflow-hidden rounded-sm border border-line bg-sand">
              {item.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center text-ink-subtle">
                  <Shirt className="h-10 w-10" strokeWidth={1.2} />
                  <span className="mt-2 text-xs">No photograph</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-5 sm:col-span-3">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge tone="navy">{CATEGORY_MAP[item.category].label}</Badge>
                <Badge>{item.subcategory}</Badge>
                <Badge tone="olive">{CONDITION_LABEL_MAP[item.condition]}</Badge>
              </div>

              <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line pt-4 text-sm">
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-ink-subtle">
                    Brand
                  </dt>
                  <dd className="mt-0.5 text-ink">{item.brand || "—"}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-ink-subtle">
                    Size
                  </dt>
                  <dd className="mt-0.5 text-ink">{item.size || "—"}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-ink-subtle">
                    Primary Color
                  </dt>
                  <dd className="mt-0.5">
                    <ColorDot color={item.primaryColor} showLabel />
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-ink-subtle">
                    Secondary Color
                  </dt>
                  <dd className="mt-0.5">
                    {item.secondaryColor ? (
                      <ColorDot color={item.secondaryColor} showLabel />
                    ) : (
                      <span className="text-ink">—</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-ink-subtle">
                    Purchase Price
                  </dt>
                  <dd className="mt-0.5 text-ink">
                    {item.purchasePrice !== null
                      ? formatCurrency(item.purchasePrice, currency)
                      : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-ink-subtle">
                    Purchase Date
                  </dt>
                  <dd className="mt-0.5 text-ink">{formatDate(item.purchaseDate)}</dd>
                </div>
              </dl>

              {item.notes ? (
                <div className="border-t border-line pt-3">
                  <p className="text-[11px] uppercase tracking-wide text-ink-subtle">
                    Notes
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-ink-muted">
                    {item.notes}
                  </p>
                </div>
              ) : null}

              <div className="border-t border-line pt-3 text-[11px] text-ink-subtle">
                Added {formatDate(item.createdAt)} · Updated {formatDate(item.updatedAt)}
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Button
                variant="primary"
                onClick={() => {
                  onOpenChange(false);
                  onEdit(item);
                }}
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Item
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  onOpenChange(false);
                  onDelete(item);
                }}
              >
                <Trash2 className="h-3.5 w-3.5 text-rust" />
                <span className="text-rust">Delete</span>
              </Button>
            </div>
          </div>
        </div>
      </ModalContent>
    </Modal>
  );
}
