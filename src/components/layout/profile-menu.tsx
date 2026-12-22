"use client";

import Link from "next/link";
import { Settings } from "lucide-react";
import { useStore } from "@/components/store-provider";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

export function ProfileMenu() {
  const { settings } = useStore();
  const initials = settings.name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="Profile menu" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-input bg-accent text-xs font-semibold">
        {initials}
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <div className="border-b px-3 py-2 text-sm">
          <p className="font-medium">{settings.name || "Unnamed"}</p>
          <p className="text-muted-foreground">Saved in this browser</p>
        </div>
        <DropdownMenuItem asChild><Link href="/settings"><Settings />Settings</Link></DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
