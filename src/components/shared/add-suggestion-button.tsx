"use client";

import { Check, Plus } from "lucide-react";
import { useStore } from "@/components/store-provider";
import { Button } from "@/components/ui/button";
import { todayIso } from "@/lib/format";
import type { Suggestion } from "@/types";

export function AddSuggestionButton({ suggestion }: { suggestion: Suggestion }) {
  const { wishlist, addWish } = useStore();
  const added = wishlist.some((i) => i.name === suggestion.name);
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={added}
      aria-label={added ? `${suggestion.name} is on your list` : `Add ${suggestion.name} to To Buy`}
      onClick={() =>
        addWish({
          name: suggestion.name,
          brand: "Any brand",
          category: suggestion.category,
          color: suggestion.color,
          price: suggestion.estimatedPrice,
          priority: suggestion.priority,
          status: "Wanted",
          addedAt: todayIso(),
        })
      }
    >
      {added ? <><Check />On your list</> : <><Plus />Add to list</>}
    </Button>
  );
}
