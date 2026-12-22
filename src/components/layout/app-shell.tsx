"use client";

import { useState } from "react";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { useStore } from "@/components/store-provider";
import { cn } from "@/lib/utils";
import { MobileNav } from "./mobile-nav";
import { ProfileMenu } from "./profile-menu";
import { SearchField } from "./search-field";
import { Sidebar } from "./sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const { ready, error } = useStore();
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-card focus:p-3">Skip to content</a>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} />
      <div className={cn("min-h-dvh", collapsed ? "lg:pl-[4.5rem]" : "lg:pl-60")}>
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-background px-3 md:px-8">
          <MobileNav />
          <SearchField />
          <div className="ml-auto"><ProfileMenu /></div>
        </header>
        <main id="main" className="mx-auto max-w-7xl px-4 py-8 md:px-8">
          {error && <p role="alert" className="mb-6 border border-destructive px-4 py-3 text-sm text-destructive">{error}</p>}
          {ready ? children : <PageSkeleton />}
        </main>
      </div>
    </>
  );
}
