"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav-items";

interface Props { collapsed?: boolean; onNavigate?: () => void }

function Links({ pathname, collapsed, onNavigate }: Props & { pathname: string | null }) {
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            title={collapsed ? label : undefined}
            className={cn(
              "flex h-11 items-center gap-3 rounded-md px-3 text-sm",
              active ? "bg-accent font-medium" : "text-muted-foreground hover:bg-muted hover:text-foreground",
              collapsed && "justify-center px-0",
            )}
          >
            <Icon className="size-[18px] shrink-0" strokeWidth={1.6} />
            <span className={cn(collapsed && "sr-only")}>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function ActiveLinks(props: Props) {
  return <Links pathname={usePathname()} {...props} />;
}

export function NavLinks(props: Props) {
  return (
    <Suspense fallback={<Links pathname={null} {...props} />}>
      <ActiveLinks {...props} />
    </Suspense>
  );
}
