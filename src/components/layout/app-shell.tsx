"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertCircle,
  BarChart3,
  Camera,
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
import { cn } from "@/lib/utils";
import { usePorma } from "@/providers/porma-provider";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/wardrobe", label: "My Wardrobe", icon: Shirt },
  { href: "/to-buy", label: "To Buy", icon: ShoppingBag },
  { href: "/recommendations", label: "Recommendations", icon: Sparkles },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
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

  const [mobileOpen, setMobileOpen] = React.useState(false);
  const drawerStartX = React.useRef<number | null>(null);
  const [drawerOffset, setDrawerOffset] = React.useState(0);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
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
    if (dx < 0) setDrawerOffset(dx);
  }

  function handleDrawerPointerEnd() {
    if (drawerOffset < -80) {
      setMobileOpen(false);
    }
    drawerStartX.current = null;
    setDrawerOffset(0);
  }

  const displayName =
    profile.fullName ||
    user?.email?.split("@")[0] ||
    (mode === "local" ? "Local Workspace" : "Account");

  return (
    <div className="flex min-h-screen bg-canvas text-ink pb-20 lg:pb-0">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-line bg-surface lg:flex">
        <div className="flex h-16 items-center border-b border-line px-6">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="font-serif text-xl font-semibold tracking-tight text-ink">
              Porma
            </span>
            <span className="text-[11px] font-medium text-olive">Wardrobe</span>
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

      {/* Mobile Swipeable Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-ink/30 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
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
            className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-line bg-surface shadow-lg"
          >
            <div className="flex h-16 items-center justify-between border-b border-line px-5">
              <span className="font-serif text-xl font-semibold tracking-tight text-ink">
                Porma
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-ink-muted hover:bg-canvas hover:text-ink"
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3" aria-label="Mobile navigation">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                const active =
                  href === "/" ? pathname === "/" : pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm",
                      active
                        ? "bg-olive text-white font-medium"
                        : "text-ink-muted hover:bg-canvas hover:text-ink",
                    )}
                  >
                    <Icon className="h-4 w-4" strokeWidth={1.6} />
                    {label}
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-line p-4">
              <Link href="/to-buy?capture=1" onClick={() => setMobileOpen(false)}>
                <Button variant="primary" className="w-full">
                  <Camera className="h-4 w-4" strokeWidth={1.6} />
                  Capture Item
                </Button>
              </Link>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-line bg-canvas/95 px-4 backdrop-blur-sm sm:px-10">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted hover:text-ink lg:hidden"
            >
              <Menu className="h-4 w-4" strokeWidth={1.6} />
            </button>

            <form
              onSubmit={handleSearchSubmit}
              className="relative hidden w-full max-w-md sm:block"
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
          </div>

          <div className="flex items-center gap-2.5">
            <Badge
              tone={mode === "supabase" ? "olive" : "neutral"}
              className="hidden sm:inline-flex"
            >
              {mode === "supabase"
                ? "Cloud Synced"
                : supabaseConfigured
                  ? "Local Session"
                  : "Local Mode"}
            </Badge>
            <MagneticWrap>
              <Link href="/to-buy?capture=1" className="hidden sm:inline-flex">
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
          className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-10 sm:py-10 animate-tag-in"
        >
          {children}
        </main>
      </div>

      {/* Mobile Floating Bottom Bar */}
      <nav
        aria-label="Quick navigation"
        className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-lg border border-line bg-surface/95 px-1 py-1.5 shadow-[0_8px_24px_rgba(36,36,36,0.08)] backdrop-blur-sm lg:hidden"
      >
        {NAV_ITEMS.slice(0, 5).map(({ href, label, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-md px-2.5 py-1 text-[10px] font-medium transition-all active:scale-95",
                active ? "bg-olive text-white" : "text-ink-muted",
              )}
            >
              <Icon className="h-4 w-4" strokeWidth={1.6} />
              <span className="truncate max-w-[54px]">{label.split(" ")[0]}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
