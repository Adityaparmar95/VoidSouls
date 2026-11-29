"use client";

import React, { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { bindClosedByAnyFallback, closeDialogWithMotion } from "@/lib/top-layer";

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  titleId: string;
  descriptionId?: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function ModalDialog({
  open,
  onClose,
  titleId,
  descriptionId,
  title,
  subtitle,
  children,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRequestedRef = useRef(false);

  const requestClose = async () => {
    if (closeRequestedRef.current) return;
    closeRequestedRef.current = true;
    await closeDialogWithMotion(dialogRef.current);
    closeRequestedRef.current = false;
    onClose();
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.removeAttribute("data-closing");
      dialog.showModal();
    } else if (!open && dialog.open) {
      void closeDialogWithMotion(dialog);
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e: Event) => {
      e.preventDefault();
      void requestClose();
    };

    const handleNativeClose = () => {
      onClose();
    };

    const unbindLightDismiss = bindClosedByAnyFallback(dialog, () => {
      void requestClose();
    });

    dialog.addEventListener("cancel", handleCancel);
    dialog.addEventListener("close", handleNativeClose);

    return () => {
      unbindLightDismiss();
      dialog.removeEventListener("cancel", handleCancel);
      dialog.removeEventListener("close", handleNativeClose);
    };
  });

  return (
    <dialog
      ref={dialogRef}
      className="ms-dialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      {...({ closedby: "any" } as Record<string, string>)}
    >
      <div className="p-6 max-h-[88dvh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-border">
          <div>
            <h2 id={titleId} className="text-lg font-bold text-ink leading-snug">
              {title}
            </h2>
            {subtitle ? (
              <p
                id={descriptionId}
                className="mt-1 text-sm text-ink-muted leading-relaxed"
              >
                {subtitle}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => void requestClose()}
            className="min-w-[44px] min-h-[44px] -mt-1 -mr-1 inline-flex items-center justify-center rounded-full text-ink-muted hover:text-ink hover:bg-surface-subtle transition-colors"
            aria-label={`Close ${title}`}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="pt-5">{children}</div>
      </div>
    </dialog>
  );
}

