import type { LucideIcon } from "lucide-react";

export function EmptyState({ icon: Icon, title, description, children }: { icon: LucideIcon; title: string; description: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center border border-dashed border-input px-6 py-16 text-center">
      <Icon className="size-6 text-muted-foreground" />
      <h3 className="mt-4 font-serif text-xl">{title}</h3>
      <p className="mt-1 mb-5 max-w-sm text-sm text-muted-foreground">{description}</p>
      {children}
    </div>
  );
}
