import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Section({
  title, href, linkLabel, className, children,
}: { title: string; href?: string; linkLabel?: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("min-w-0", className)}>
      <div className="mb-4 flex min-h-11 items-center justify-between gap-4 border-b">
        <h2 className="font-serif text-xl">{title}</h2>
        {href && (
          <Link href={href} className="flex min-h-11 items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            {linkLabel}<ArrowRight className="size-4" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
