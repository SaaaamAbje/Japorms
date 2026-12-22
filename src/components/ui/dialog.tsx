"use client";

import { X } from "lucide-react";
import { Dialog as Primitive } from "radix-ui";
import { cn } from "@/lib/utils";

export const Dialog = Primitive.Root;
export const DialogTrigger = Primitive.Trigger;
export const DialogClose = Primitive.Close;

export function DialogContent({
  title, description, className, children, ...props
}: React.ComponentProps<typeof Primitive.Content> & { title: string; description: string }) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className="fixed inset-0 z-50 bg-black/40" />
      <Primitive.Content
        className={cn(
          "fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] overflow-y-auto border-t bg-background p-5 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:w-[min(36rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-lg sm:border sm:p-7",
          className,
        )}
        {...props}
      >
        <div className="mb-5 pr-10">
          <Primitive.Title className="font-serif text-2xl">{title}</Primitive.Title>
          <Primitive.Description className="mt-1 text-sm text-muted-foreground">{description}</Primitive.Description>
        </div>
        {children}
        <Primitive.Close aria-label="Close" className="absolute top-3 right-3 grid size-11 place-items-center rounded-md hover:bg-muted">
          <X className="size-4" />
        </Primitive.Close>
      </Primitive.Content>
    </Primitive.Portal>
  );
}
