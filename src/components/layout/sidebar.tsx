"use client";

import Link from "next/link";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { NavLinks } from "./nav-links";

export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  return (
    <aside className={cn("fixed inset-y-0 left-0 z-30 hidden flex-col border-r bg-card p-3 lg:flex", collapsed ? "w-[4.5rem]" : "w-60")}>
      <Link href="/" className={cn("mb-8 flex h-11 items-center font-serif text-2xl tracking-[0.18em]", collapsed ? "justify-center" : "px-3")}>
        {collapsed ? "P" : "PORMA"}
      </Link>
      <NavLinks collapsed={collapsed} />
      <Button variant="ghost" onClick={onToggle} className={cn("mt-auto text-muted-foreground", !collapsed && "justify-start px-3")} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
        {collapsed ? <PanelLeftOpen /> : <><PanelLeftClose />Collapse</>}
      </Button>
    </aside>
  );
}
