"use client";

import type { ComponentProps } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

function Sheet(props: ComponentProps<typeof Dialog>) {
  return <Dialog {...props} />;
}

function SheetContent({
  className,
  side = "right",
  children,
  ...props
}: ComponentProps<typeof DialogContent> & {
  side?: "top" | "right" | "bottom" | "left";
}) {
  const sideClasses = {
    top: "inset-x-0 top-0 h-auto border-b",
    right: "inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm",
    bottom: "inset-x-0 bottom-0 h-auto border-t",
    left: "inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-xs",
  };

  return (
    <DialogContent
      className={cn(
        "translate-x-0 translate-y-0 rounded-none p-0",
        sideClasses[side],
        className,
      )}
      {...props}
    >
      {children}
    </DialogContent>
  );
}

function SheetHeader({ className, ...props }: ComponentProps<"div">) {
  return <DialogHeader className={className} {...props} />;
}

function SheetTitle(props: ComponentProps<typeof DialogTitle>) {
  return <DialogTitle {...props} />;
}

function SheetDescription(props: ComponentProps<typeof DialogDescription>) {
  return <DialogDescription {...props} />;
}

export { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle };
