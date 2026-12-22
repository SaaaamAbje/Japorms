"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import {
  Camera,
  Check,
  ExternalLink,
  Pencil,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/form-controls";
import { Badge, Panel } from "@/components/ui/primitives";
import {
  MagneticWrap,
  SwipeActionCard,
  TiltCard,
} from "@/components/ui/gestures";
import {
  ColorDot,
  ConfirmDialog,
  EmptyState,
  PageHeader,
} from "@/components/common/shared";
import { CameraCaptureDialog } from "@/components/wishlist/camera-capture-dialog";
import { PurchaseConfirmDialog } from "@/components/wishlist/purchase-confirm-dialog";
import { WishlistFormDialog } from "@/components/wishlist/wishlist-form-dialog";
import { PRIORITY_TONE } from "@/lib/category-theme";
import { CATEGORY_MAP } from "@/lib/constants";
import type { WishlistItem, WishlistStatus } from "@/lib/types";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { usePorma } from "@/providers/porma-provider";

function ToBuyInner() {
  const searchParams = useSearchParams();
  const {
    hydrated,
    profile,
    wishlistItems,
    budgetSummary,
    analysisReport,
    globalSearch,
    addWishlistItem,
    updateWishlistItem,
    deleteWishlistItem,
    markWishlistPurchased,
  } = usePorma();

  const [statusFilter, setStatusFilter] = React.useState<WishlistStatus | "active" | "all">("active");
  const [cameraOpen, setCameraOpen] = React.useState(false);
  const [formOpen, setFormOpen] = React.useState(false);
  const [capturedImage, setCapturedImage] = React.useState<string | null>(null);
  const [editingItem, setEditingItem] = React.useState<WishlistItem | null>(null);
  const [purchasingItem, setPurchasingItem] = React.useState<WishlistItem | null>(null);
  const [deletingItem, setDeletingItem] = React.useState<WishlistItem | null>(null);

  React.useEffect(() => {
    if (searchParams.get("capture") === "1") {
      setCameraOpen(true);
    }
  }, [searchParams]);

  const evaluationMap = React.useMemo(() => {
    const map = new Map<string, (typeof analysisReport.wishlistEvaluations)[number]>();
    for (const ev of analysisReport.wishlistEvaluations) {
      map.set(ev.wishlistItem.id, ev);
    }
    return map;
  }, [analysisReport]);

  const filteredItems = React.useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    return wishlistItems.filter((item) => {
      if (statusFilter === "active") {
        if (item.status !== "considering" && item.status !== "planned") return false;
      } else if (statusFilter !== "all" && item.status !== statusFilter) {
        return false;
      }
      if (q) {
        const hay = [
          item.name,
          item.brand ?? "",
          item.color,
          item.storeName ?? "",
          item.notes ?? "",
          CATEGORY_MAP[item.category].label,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [globalSearch, statusFilter, wishlistItems]);

  return (
    <div className="space-y-7">
      <PageHeader
        eyebrow="Visual Wishlist"
        title="To Buy"
        description="Capture items you spot in-store or add products manually. Swipe cards right to mark purchased or left to remove."
        actions={
          <>
            <MagneticWrap>
              <Button variant="outline" onClick={() => setCameraOpen(true)}>
                <Camera className="h-4 w-4" strokeWidth={1.6} />
                Capture Item
              </Button>
            </MagneticWrap>
            <MagneticWrap>
              <Button
                onClick={() => {
                  setEditingItem(null);
                  setCapturedImage(null);
                  setFormOpen(true);
                }}
              >
                <Plus className="h-4 w-4" strokeWidth={1.6} />
                Add Manually
              </Button>
            </MagneticWrap>
          </>
        }
      />

      <Panel className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-5 text-xs">
          <div>
            <span className="text-ink-muted">Estimated active total: </span>
            <strong className="font-medium text-ink tabular-nums">
              {formatCurrency(
                hydrated ? budgetSummary.totalEstimatedWishlistValue : 0,
                profile.currency,
              )}
            </strong>
          </div>
          {budgetSummary.monthlyBudget > 0 ? (
            <div>
              <span className="text-ink-muted">Remaining this month: </span>
              <strong
                className={cn(
                  "font-medium tabular-nums",
                  budgetSummary.isOverBudget ? "text-rust" : "text-olive",
                )}
              >
                {formatCurrency(
                  budgetSummary.remainingBudget ?? 0,
                  profile.currency,
                )}
              </strong>
            </div>
          ) : null}
        </div>

        <NativeSelect
          aria-label="Filter wishlist status"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as WishlistStatus | "active" | "all")
          }
          className="w-44"
        >
          <option value="active">Active items</option>
          <option value="considering">Considering</option>
          <option value="planned">Planned</option>
          <option value="purchased">Purchased</option>
          <option value="archived">Archived</option>
          <option value="all">All statuses</option>
        </NativeSelect>
      </Panel>

      {!hydrated || wishlistItems.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your To Buy list is empty"
          description="Use your device camera to photograph shoes or clothes you are considering, or add products manually."
          primaryAction={
            <Button onClick={() => setCameraOpen(true)}>
              <Camera className="h-4 w-4" strokeWidth={1.6} />
              Capture Item
            </Button>
          }
          secondaryAction={
            <Button
              variant="outline"
              onClick={() => {
                setEditingItem(null);
                setCapturedImage(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4" strokeWidth={1.6} />
              Add Manually
            </Button>
          }
        />
      ) : filteredItems.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No items in this view"
          description="Change the status filter or clear your search query."
          primaryAction={
            <Button variant="outline" onClick={() => setStatusFilter("all")}>
              Show all wishlist items
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const evaluation = evaluationMap.get(item.id);
            return (
              <TiltCard key={item.id} maxTilt={3} glare>
                <SwipeActionCard
                  rightLabel={item.status !== "purchased" ? "Mark Purchased" : "Edit"}
                  rightIcon={
                    item.status !== "purchased" ? (
                      <Check className="h-4 w-4" strokeWidth={1.6} />
                    ) : (
                      <Pencil className="h-4 w-4" strokeWidth={1.6} />
                    )
                  }
                  rightColor="bg-olive text-white"
                  leftLabel="Delete"
                  leftIcon={<Trash2 className="h-4 w-4" strokeWidth={1.6} />}
                  leftColor="bg-rust text-white"
                  onSwipeRight={() => {
                    if (item.status !== "purchased") {
                      setPurchasingItem(item);
                    } else {
                      setEditingItem(item);
                      setCapturedImage(null);
                      setFormOpen(true);
                    }
                  }}
                  onSwipeLeft={() => setDeletingItem(item)}
                >
                  <article className="group flex flex-col bg-surface">
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-sand">
                      {item.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center text-ink-muted">
                          <ShoppingBag className="h-8 w-8" strokeWidth={1.4} />
                          <span className="mt-2 text-xs">No photograph</span>
                        </div>
                      )}
                      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                        <Badge tone={PRIORITY_TONE[item.priority]}>
                          {item.priority}
                        </Badge>
                        {item.status === "purchased" ? (
                          <Badge tone="olive">Purchased</Badge>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-semibold text-ink">
                            {item.name}
                          </h3>
                          <span className="shrink-0 text-sm font-medium text-olive tabular-nums">
                            {item.estimatedPrice !== null
                              ? formatCurrency(item.estimatedPrice, profile.currency)
                              : "—"}
                          </span>
                        </div>

                        <p className="text-xs text-ink-muted">
                          {CATEGORY_MAP[item.category].label}
                          {item.subcategory ? ` · ${item.subcategory}` : ""}
                          {item.brand ? ` · ${item.brand}` : ""}
                        </p>

                        <div className="flex items-center justify-between">
                          <ColorDot color={item.color} size="xs" showLabel />
                          {item.storeName ? (
                            <span className="text-[11px] text-ink-muted">
                              {item.storeName}
                            </span>
                          ) : null}
                        </div>

                        {evaluation && evaluation.verdict === "potential_duplicate" ? (
                          <p className="rounded-md border border-[#EAE0CA] bg-marigold-soft px-2.5 py-1.5 text-[11px] text-amber">
                            Similar item already owned ({evaluation.similarityScore}% match)
                          </p>
                        ) : null}

                        {item.productUrl ? (
                          <a
                            href={item.productUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-medium text-olive hover:underline"
                          >
                            Product link
                            <ExternalLink className="h-3 w-3" strokeWidth={1.6} />
                          </a>
                        ) : null}

                        <p className="text-[11px] text-ink-muted">
                          Added {formatDate(item.createdAt)}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
                        {item.status !== "purchased" ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setPurchasingItem(item)}
                          >
                            <Check className="h-3.5 w-3.5" strokeWidth={1.6} />
                            Mark Purchased
                          </Button>
                        ) : (
                          <Badge tone="olive">Completed</Badge>
                        )}

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            aria-label={`Edit ${item.name}`}
                            onClick={() => {
                              setEditingItem(item);
                              setCapturedImage(null);
                              setFormOpen(true);
                            }}
                            className="rounded-md p-1.5 text-ink-muted hover:bg-canvas hover:text-ink"
                          >
                            <Pencil className="h-3.5 w-3.5" strokeWidth={1.6} />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${item.name}`}
                            onClick={() => setDeletingItem(item)}
                            className="rounded-md p-1.5 text-ink-muted hover:bg-coral-soft hover:text-rust"
                          >
                            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </SwipeActionCard>
              </TiltCard>
            );
          })}
        </div>
      )}

      <CameraCaptureDialog
        open={cameraOpen}
        onOpenChange={setCameraOpen}
        onConfirmImage={(dataUrl) => {
          setEditingItem(null);
          setCapturedImage(dataUrl);
          setFormOpen(true);
        }}
      />

      <WishlistFormDialog
        open={formOpen}
        onOpenChange={(next) => {
          setFormOpen(next);
          if (!next) {
            setEditingItem(null);
            setCapturedImage(null);
          }
        }}
        initialItem={editingItem}
        initialImageUrl={capturedImage}
        currency={profile.currency}
        onSave={async (input) => {
          if (editingItem) {
            await updateWishlistItem(editingItem.id, input);
          } else {
            await addWishlistItem(input);
          }
        }}
      />

      <PurchaseConfirmDialog
        item={purchasingItem}
        currency={profile.currency}
        open={Boolean(purchasingItem)}
        onOpenChange={(next) => {
          if (!next) setPurchasingItem(null);
        }}
        onConfirm={async (input) => {
          await markWishlistPurchased(input);
        }}
      />

      <ConfirmDialog
        open={Boolean(deletingItem)}
        onOpenChange={(next) => {
          if (!next) setDeletingItem(null);
        }}
        title="Delete wishlist item?"
        description={
          deletingItem
            ? `Remove "${deletingItem.name}" from your To Buy list?`
            : ""
        }
        onConfirm={async () => {
          if (deletingItem) {
            await deleteWishlistItem(deletingItem.id);
          }
        }}
      />
    </div>
  );
}

export default function ToBuyPage() {
  return (
    <React.Suspense
      fallback={<div className="text-sm text-ink-muted">Loading wishlist...</div>}
    >
      <ToBuyInner />
    </React.Suspense>
  );
}
