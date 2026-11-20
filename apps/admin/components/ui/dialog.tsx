"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

export function Dialog({ open, onClose, title, children, className, busy = false }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; className?: string; busy?: boolean }) {
  return <DialogPrimitive.Root open={open} onOpenChange={value => { if (!value && !busy) onClose(); }}>
    <DialogPrimitive.Portal><DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-foreground/30" />
      <DialogPrimitive.Popup className={cn("fixed left-1/2 top-1/2 z-50 flex max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto rounded-panel border border-border bg-popover p-4 text-sm shadow-menu outline-none sm:p-6", className)}>
        <DialogPrimitive.Title className="pr-10 text-base font-medium leading-6">{title}</DialogPrimitive.Title>
        <DialogPrimitive.Close disabled={busy} aria-label="Close dialog" className="absolute right-2 top-2 flex size-11 items-center justify-center rounded-control text-muted-foreground hover:bg-muted disabled:opacity-50"><HugeiconsIcon icon={Cancel01Icon} size={18} aria-hidden="true" /></DialogPrimitive.Close>
        {children}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  </DialogPrimitive.Root>;
}
