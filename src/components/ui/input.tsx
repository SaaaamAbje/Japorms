import { cn } from "@/lib/utils";

export const fieldClass =
  "h-11 w-full min-w-0 rounded-md border border-input bg-card px-3 text-base placeholder:text-muted-foreground aria-invalid:border-destructive md:h-10 md:text-sm";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(fieldClass, className)} {...props} />;
}
