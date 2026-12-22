import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn(
      "text-xs font-medium tracking-wide text-ink-muted",
      className,
    )}
    {...props}
  />
));
Label.displayName = "Label";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      tone: {
        neutral: "border-line bg-canvas text-ink-muted",
        navy: "border-[#D7DDD0] bg-olive-soft text-olive",
        cobalt: "border-[#D7DDD0] bg-olive-soft text-olive",
        coral: "border-[#EED2CD] bg-coral-soft text-rust",
        marigold: "border-[#EAE0CA] bg-marigold-soft text-amber",
        matcha: "border-[#D7DDD0] bg-olive-soft text-olive",
        berry: "border-[#E2D9DF] bg-berry-soft text-berry",
        olive: "border-[#D7DDD0] bg-olive-soft text-olive",
        amber: "border-[#EAE0CA] bg-marigold-soft text-amber",
        rust: "border-[#EED2CD] bg-coral-soft text-rust",
        ink: "border-ink bg-ink text-white",
      },
    },
    defaultVariants: {
      tone: "neutral",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone }), className)} {...props} />;
}

export function Panel({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-lg border border-line bg-surface shadow-[0_1px_2px_rgba(36,36,36,0.03)]",
        className,
      )}
      {...props}
    />
  );
}

export function Hairline({ className }: { className?: string }) {
  return <hr className={cn("border-0 border-t border-line", className)} />;
}
