"use client";

import React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  dir?: "rtl" | "ltr";
  side?: "start" | "end";
  children: React.ReactNode;
}

export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  dir = "rtl",
  side = "start",
  children,
}: DrawerProps) {
  const positionClass =
    side === "start"
      ? "inset-y-0 start-0 border-e"
      : "inset-y-0 end-0 border-s";

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay
          className="drawer-overlay fixed inset-0 backdrop-blur-[2px]"
          style={{ zIndex: "var(--z-overlay)", backgroundColor: "rgba(0, 0, 0, 0.65)" }}
        />
        <Dialog.Content
          dir={dir}
          data-side={side}
          aria-describedby={description ? undefined : undefined}
          className={`drawer-panel fixed ${positionClass} flex w-[min(88vw,22rem)] flex-col overflow-y-auto p-5 outline-none`}
          style={{
            zIndex: "var(--z-dialog)",
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--border-strong)",
            boxShadow: "var(--shadow-overlay)",
            color: "var(--text-primary)",
          }}
        >
          <div className="flex items-center justify-between gap-3 border-b pb-4" style={{ borderColor: "var(--border-subtle)" }}>
            <Dialog.Title className="text-sm font-semibold">{title}</Dialog.Title>
            <Dialog.Close asChild>
              <button
                type="button"
                className="btn-secondary flex h-9 w-9 items-center justify-center"
                aria-label={dir === "rtl" ? "إغلاق القائمة" : "Close menu"}
              >
                <X className="h-4 w-4" />
              </button>
            </Dialog.Close>
          </div>
          {description && (
            <Dialog.Description className="mt-2 text-xs" style={{ color: "var(--text-muted)" }}>
              {description}
            </Dialog.Description>
          )}
          <div className="mt-4 flex-1">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
