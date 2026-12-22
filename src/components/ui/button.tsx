"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 cursor-pointer border select-none active:scale-[0.98]",
  {
    variants: {
      variant: {
        primary:
          "bg-olive text-white border-olive shadow-xs hover:bg-olive-hover hover:border-olive-hover",
        coral:
          "bg-ink text-white border-ink shadow-xs hover:bg-[#383838]",
        marigold:
          "bg-sand text-ink border-line shadow-xs hover:bg-beige",
        matcha:
          "bg-olive text-white border-olive shadow-xs hover:bg-olive-hover",
        ink: "bg-ink text-white border-ink shadow-xs hover:bg-[#383838]",
        outline:
          "bg-surface text-ink border-line shadow-xs hover:bg-canvas hover:border-[#D5D3CD]",
        subtle:
          "bg-sand text-ink border-transparent hover:bg-beige",
        ghost:
          "bg-transparent text-ink-muted border-transparent hover:bg-sand hover:text-ink",
        danger:
          "bg-rust text-white border-rust shadow-xs hover:bg-[#9E4B3C]",
      },
      size: {
        sm: "h-8 px-3 text-xs",
        md: "h-9.5 px-4 text-sm",
        lg: "h-11 px-5 text-sm",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, type = "button", ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : type}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";
