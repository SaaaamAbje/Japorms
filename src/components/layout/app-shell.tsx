"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertCircle,
  BarChart3,
  Camera,
  ChevronRight,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  Shirt,
  ShoppingBag,
  Sparkles,
  UserCircle2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form-controls";
import { Badge } from "@/components/ui/primitives";
import { MagneticWrap } from "@/components/ui/gestures";
import { JapormsLogo } from "@/components/common/logo";
import { cn } from "@/lib/utils";
import { usePorma } from "@/providers/porma-provider";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", mobileLabel: "Home", icon: LayoutDashboard },
  { href: "/wardrobe", label: "My Wardrobe", mobileLabel: "Wardrobe", icon: Shirt },
  { href: "/to-buy", label: "To Buy", mobileLabel: "To Buy", icon: ShoppingBag },
  { href: "/recommendations", label: "Recommendations", mobileLabel: "Recs", icon: Sparkles },
  { href: "/analytics", label: "Analytics", mobileLabel: "Analytics", icon: BarChart3 },
  { href: "/settings", label: "Settings", mobileLabel: "Settings", icon: Settings },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    hydrated,
    mode,
    supabaseConfigured,
    user,
    profile,
    stats,
    error,
    clearError,
    globalSearch,
    setGlobalSearch,
    signOut,
  } = usePorma();

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = React.useState(false);
  const searchInputRef = React.useRef<HTMLInputElement | null>(null);
  const drawerStartX = React.useRef<number | null>(null);
  const [drawerOffset, setDrawerOffset] = React.useState(0);

  React.useEffect(() => {
    if (mobileSearchOpen) {
      searchInputRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  // Close overlays automatically on route change
  React.useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMobileSearchOpen(false);
    if (pathname !== "/wardrobe" && pathname !== "/to-buy") {
      router.push("/wardrobe");
    }
  }

  function handleDrawerPointerDown(e: React.PointerEvent<HTMLElement>) {
    drawerStartX.current = e.clientX;
  }

  function handleDrawerPointerMove(e: React.PointerEvent<HTMLElement>) {
    if (drawerStartX.current === null) return;
    const dx = e.clientX - drawerStartX.current;
    if (dx > 0) setDrawerOffset(dx);
  }

  function handleDrawerPointerEnd() {
    if (drawerOffset > 80) {
      setMobileMenuOpen(false);
    }
    drawerStartX.current = null;
    setDrawerOffset(0);
  }

  const displayName =
    profile.fullName ||
    user?.email?.split("@")[0] ||
    (mode === "local" ? "Local Workspace" : "Account");

  const isMoreActive =
    pathname.startsWith("/recommendations") ||
    pathname.startsWith("/analytics") ||
    pathname.startsWith("/settings");

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-surface lg:flex">
        <div className="flex h-16 items-center border-b border-line px-6">
          <Link href="/" className="flex items-center">
            <JapormsLogo size="md" />
          </Link>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Primary navigation">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active =
              href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm transition-colors",
                  active
                    ? "bg-olive text-white font-medium"
                    : "text-ink-muted hover:bg-canvas hover:text-ink",
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                  <span>{label}</span>
                </span>

                {href === "/wardrobe" && hydrated && stats.wardrobeCount > 0 ? (
                  <span
                    className={cn(
                      "text-xs tabular-nums",
                      active ? "text-white/85" : "text-ink-muted",
                    )}
                  >
                    {stats.wardrobeCount}
                  </span>
                ) : href === "/to-buy" && hydrated && stats.activeWishlistCount > 0 ? (
                  <span
                    className={cn(
                      "text-xs tabular-nums",
                      active ? "text-white/85" : "text-ink-muted",
                    )}
                  >
                    {stats.activeWishlistCount}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-line p-4">
          <MagneticWrap className="w-full">
            <Link href="/to-buy?capture=1" className="block w-full">
              <Button variant="outline" className="w-full justify-center">
                <Camera className="h-4 w-4" strokeWidth={1.6} />
                Capture Item
              </Button>
            </Link>
          </MagneticWrap>

          <div className="flex items-center justify-between rounded-lg border border-line bg-canvas px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-ink">
                {displayName}
              </p>
              <p className="truncate text-[11px] text-ink-muted">
                {mode === "supabase" ? "Cloud synced" : "Device storage"}
              </p>
            </div>
            {user ? (
              <button
                type="button"
                onClick={() => void signOut()}
                title="Sign out"
                aria-label="Sign out"
                className="rounded-md p-1 text-ink-muted hover:bg-sand hover:text-ink"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.6} />
              </button>
            ) : (
              <Link
                href="/settings"
                aria-label="Workspace settings"
                className="rounded-md p-1 text-ink-muted hover:bg-sand hover:text-ink"
              >
                <UserCircle2 className="h-4 w-4" strokeWidth={1.6} />
              </Link>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile "More" Swipeable Right Sheet */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-ink/35 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside
            onPointerDown={handleDrawerPointerDown}
            onPointerMove={handleDrawerPointerMove}
            onPointerUp={handleDrawerPointerEnd}
            onPointerCancel={handleDrawerPointerEnd}
            style={{
              transform: `translateX(${drawerOffset}px)`,
              transition:
                drawerOffset === 0
                  ? "transform 240ms cubic-bezier(0.22, 1, 0.36, 1)"
                  : "none",
              touchAction: "pan-y",
            }}
            className="fixed inset-y-0 right-0 flex w-80 max-w-[88vw] flex-col border-l border-line bg-surface shadow-xl pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
          >
            <div className="flex h-16 items-center justify-between border-b border-line px-5">
              <span className="font-serif text-lg font-semibold text-ink">
                More
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-ink-muted hover:bg-canvas hover:text-ink"
              >
                <X className="h-5 w-5" strokeWidth={1.6} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1">
              <p className="px-3 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                Tools & Insights
              </p>
              {NAV_ITEMS.slice(3).map(({ href, label, icon: Icon }) => {
                const active = pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex min-h-[48px] items-center justify-between rounded-lg px-3.5 py-3 text-sm transition-colors active:scale-[0.99]",
                      active
                        ? "bg-olive text-white font-medium"
                        : "text-ink hover:bg-canvas",
                    )}
                  >
                    <span className="flex items-center gap-3.5">
                      <Icon className="h-5 w-5 shrink-0" strokeWidth={1.6} />
                      <span>{label}</span>
                    </span>
                    <ChevronRight
                      className={cn(
                        "h-4 w-4",
                        active ? "text-white/75" : "text-ink-muted",
                      )}
                      strokeWidth={1.6}
                    />
                  </Link>
                );
              })}

              <p className="px-3 pb-1 pt-5 text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                Quick Jump
              </p>
              {NAV_ITEMS.slice(0, 3).map(({ href, label, icon: Icon }) => {
                const active =
                  href === "/" ? pathname === "/" : pathname.startsWith(href);
                const count =
                  href === "/wardrobe"
                    ? stats.wardrobeCount
                    : href === "/to-buy"
                      ? stats.activeWishlistCount
                      : null;
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex min-h-[48px] items-center justify-between rounded-lg px-3.5 py-3 text-sm transition-colors active:scale-[0.99]",
                      active
                        ? "bg-olive-soft text-olive font-medium"
                        : "text-ink-muted hover:bg-canvas hover:text-ink",
                    )}
                  >
                    <span className="flex items-center gap-3.5">
                      <Icon className="h-5 w-5 shrink-0" strokeWidth={1.6} />
                      <span>{label}</span>
                    </span>
                    {hydrated && count !== null && count > 0 ? (
                      <span className="rounded-md bg-sand px-2 py-0.5 text-xs tabular-nums text-ink">
                        {count}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>

            <div className="border-t border-line p-4 space-y-3">
              <div className="flex items-center justify-between rounded-lg border border-line bg-canvas px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">
                    {displayName}
                  </p>
                  <p className="truncate text-xs text-ink-muted">
                    {mode === "supabase" ? "Cloud synced" : "Device storage"}
                  </p>
                </div>
                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      void signOut();
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 text-xs font-medium text-rust"
                  >
                    <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
                    Sign out
                  </button>
                ) : (
                  <Badge tone="neutral">Local</Badge>
                )}
              </div>
              <p className="text-center text-[11px] text-ink-muted">
                Swipe right to close
              </p>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur-sm pt-[env(safe-area-inset-top)]">
          <div className="flex h-15 items-center justify-between gap-3 px-4 sm:h-16 sm:px-10">
            {/* Mobile Brand */}
            <Link href="/" className="inline-flex items-center lg:hidden">
              <JapormsLogo size="sm" />
            </Link>

            {/* Desktop Search */}
            <form
              onSubmit={handleSearchSubmit}
              className="relative hidden w-full max-w-md lg:block"
            >
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                strokeWidth={1.6}
              />
              <Input
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                placeholder="Search wardrobe or wishlist..."
                aria-label="Search wardrobe or wishlist"
                className="pl-9 pr-8 bg-surface"
              />
              {globalSearch ? (
                <button
                  type="button"
                  onClick={() => setGlobalSearch("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.6} />
                </button>
              ) : null}
            </form>

            {/* Mobile Right Actions (44px+ touch targets) */}
            <div className="flex items-center gap-1 lg:hidden">
              <button
                type="button"
                aria-label="Toggle search"
                onClick={() => setMobileSearchOpen((v) => !v)}
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-lg border transition-colors",
                  mobileSearchOpen || globalSearch
                    ? "border-olive bg-olive-soft text-olive"
                    : "border-transparent text-ink hover:bg-sand",
                )}
              >
                {mobileSearchOpen ? (
                  <X className="h-5 w-5" strokeWidth={1.6} />
                ) : (
                  <Search className="h-5 w-5" strokeWidth={1.6} />
                )}
              </button>
              <Link
                href="/settings"
                aria-label="Profile and settings"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-ink hover:bg-sand"
              >
                <UserCircle2 className="h-5 w-5" strokeWidth={1.6} />
              </Link>
            </div>

            {/* Desktop Right Actions */}
            <div className="hidden items-center gap-2.5 lg:flex">
              <Badge tone={mode === "supabase" ? "olive" : "neutral"}>
                {mode === "supabase"
                  ? "Cloud Synced"
                  : supabaseConfigured
                    ? "Local Session"
                    : "Local Mode"}
              </Badge>
              <MagneticWrap>
                <Link href="/to-buy?capture=1">
                  <Button variant="outline" size="sm">
                    <Camera className="h-3.5 w-3.5" strokeWidth={1.6} />
                    Capture
                  </Button>
                </Link>
              </MagneticWrap>
              <Link
                href="/settings"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted transition-colors hover:bg-sand hover:text-ink"
                aria-label="Profile and settings"
              >
                <UserCircle2 className="h-4 w-4" strokeWidth={1.6} />
              </Link>
            </div>
          </div>

          {/* Expandable Mobile Search Bar */}
          {mobileSearchOpen ? (
            <form
              onSubmit={handleSearchSubmit}
              className="border-t border-line bg-surface px-4 py-2.5 lg:hidden"
            >
              <div className="relative flex items-center gap-2">
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                    strokeWidth={1.6}
                  />
                  <Input
                    ref={searchInputRef}
                    value={globalSearch}
                    onChange={(e) => setGlobalSearch(e.target.value)}
                    placeholder="Search clothes, shoes, brands..."
                    aria-label="Search wardrobe or wishlist"
                    className="h-10 pl-9 pr-8 bg-canvas"
                  />
                  {globalSearch ? (
                    <button
                      type="button"
                      onClick={() => setGlobalSearch("")}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted"
                    >
                      <X className="h-4 w-4" strokeWidth={1.6} />
                    </button>
                  ) : null}
                </div>
                <Button type="submit" size="sm" className="h-10 px-3.5">
                  Go
                </Button>
              </div>
            </form>
          ) : null}
        </header>

        {error ? (
          <div className="border-b border-[#EED2CD] bg-coral-soft px-4 py-2.5 text-sm text-rust sm:px-10">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" strokeWidth={1.6} />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={clearError}
                className="text-xs font-medium underline hover:opacity-80"
              >
                Dismiss
              </button>
            </div>
          </div>
        ) : null}

        <main
          key={pathname}
          className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-8 sm:pt-8 lg:px-10 lg:py-10 animate-tag-in"
        >
          {children}
        </main>
      </div>

      {/* Docked Mobile Bottom Tab Bar (Thumb-friendly, Safe-area aware) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 backdrop-blur-md pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 items-center px-1 pt-1.5">
          {/* Home */}
          <Link
            href="/"
            className={cn(
              "flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-lg px-1 transition-colors active:scale-95",
              pathname === "/" ? "text-olive font-semibold" : "text-ink-muted",
            )}
          >
            <Home className="h-5 w-5" strokeWidth={pathname === "/" ? 2 : 1.6} />
            <span className="text-[11px] leading-none">Home</span>
          </Link>

          {/* Wardrobe */}
          <Link
            href="/wardrobe"
            className={cn(
              "relative flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-lg px-1 transition-colors active:scale-95",
              pathname.startsWith("/wardrobe")
                ? "text-olive font-semibold"
                : "text-ink-muted",
            )}
          >
            <span className="relative">
              <Shirt
                className="h-5 w-5"
                strokeWidth={pathname.startsWith("/wardrobe") ? 2 : 1.6}
              />
              {hydrated && stats.wardrobeCount > 0 ? (
                <span className="absolute -right-2.5 -top-1.5 min-w-[16px] rounded-full bg-olive px-1 text-center text-[9px] font-semibold leading-[16px] text-white">
                  {stats.wardrobeCount > 99 ? "99+" : stats.wardrobeCount}
                </span>
              ) : null}
            </span>
            <span className="text-[11px] leading-none">Wardrobe</span>
          </Link>

          {/* Center Primary Capture Action */}
          <Link
            href="/to-buy?capture=1"
            aria-label="Capture item with camera"
            className="flex min-h-[50px] flex-col items-center justify-center gap-0.5 active:scale-95"
          >
            <span className="flex h-11 w-11 -translate-y-2 items-center justify-center rounded-full border-2 border-surface bg-olive text-white shadow-md">
              <Camera className="h-5 w-5" strokeWidth={1.8} />
            </span>
            <span className="-mt-1.5 text-[10px] font-medium leading-none text-olive">
              Capture
            </span>
          </Link>

          {/* To Buy */}
          <Link
            href="/to-buy"
            className={cn(
              "relative flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-lg px-1 transition-colors active:scale-95",
              pathname.startsWith("/to-buy")
                ? "text-olive font-semibold"
                : "text-ink-muted",
            )}
          >
            <span className="relative">
              <ShoppingBag
                className="h-5 w-5"
                strokeWidth={pathname.startsWith("/to-buy") ? 2 : 1.6}
              />
              {hydrated && stats.activeWishlistCount > 0 ? (
                <span className="absolute -right-2.5 -top-1.5 min-w-[16px] rounded-full bg-ink px-1 text-center text-[9px] font-semibold leading-[16px] text-white">
                  {stats.activeWishlistCount > 99 ? "99+" : stats.activeWishlistCount}
                </span>
              ) : null}
            </span>
            <span className="text-[11px] leading-none">To Buy</span>
          </Link>

          {/* More (Recs, Analytics, Settings) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className={cn(
              "flex min-h-[50px] flex-col items-center justify-center gap-1 rounded-lg px-1 transition-colors active:scale-95",
              isMoreActive || mobileMenuOpen
                ? "text-olive font-semibold"
                : "text-ink-muted",
            )}
          >
            <Menu
              className="h-5 w-5"
              strokeWidth={isMoreActive || mobileMenuOpen ? 2 : 1.6}
            />
            <span className="text-[11px] leading-none">More</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
