import { formatPrice } from "@/lib/format";
import type { Suggestion } from "@/types";
import { AddSuggestionButton } from "./add-suggestion-button";
import { ProductImage } from "./product-image";

export function SuggestionList({ suggestions }: { suggestions: Suggestion[] }) {
  return (
    <ul className="divide-y">
      {suggestions.map((s) => (
        <li key={s.id} className="flex gap-4 py-4">
          <ProductImage item={s} className="w-20 shrink-0 self-start" />
          <div className="min-w-0 flex-1">
            <p className="font-medium">{s.name}</p>
            <p className="text-xs text-muted-foreground">{s.category} · about {formatPrice(s.estimatedPrice)} · {s.priority} priority</p>
            <p className="mt-1 mb-3 text-sm">{s.reason}</p>
            <AddSuggestionButton suggestion={s} />
          </div>
        </li>
      ))}
    </ul>
  );
}
