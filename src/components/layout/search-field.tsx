"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";

export function SearchField() {
  const router = useRouter();
  return (
    <form
      role="search"
      className="relative w-full max-w-md"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const q = String(new FormData(form).get("q") ?? "").trim();
        router.push(q ? `/wardrobe?q=${encodeURIComponent(q)}` : "/wardrobe");
        form.reset();
      }}
    >
      <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input name="q" type="search" enterKeyHint="search" aria-label="Search your wardrobe" placeholder="Search wardrobe" className="pl-9" />
    </form>
  );
}
