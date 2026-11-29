"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

type ToastTone = "success" | "info" | "error";

interface ToastPayload {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastContextValue {
  notify: (message: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue>({
  notify: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastPayload | null>(null);
  const queuedRef = useRef<ToastPayload | null>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const hideToast = useCallback(() => {
    clearTimer();
    const el = popoverRef.current as (HTMLDivElement & {
      hidePopover?: () => void;
    }) | null;
    try {
      if (el?.matches(":popover-open")) {
        el.hidePopover?.();
      }
    } catch {
      // Popover already closed
    }
    setToast(null);
  }, [clearTimer]);

  const scheduleHide = useCallback(() => {
    clearTimer();
    timerRef.current = window.setTimeout(() => {
      hideToast();
    }, 5200);
  }, [clearTimer, hideToast]);

  const showInTopLayer = useCallback(
    (payload: ToastPayload) => {
      setToast(payload);
      requestAnimationFrame(() => {
        const el = popoverRef.current as (HTMLDivElement & {
          showPopover?: () => void;
        }) | null;
        try {
          if (el && !el.matches(":popover-open")) {
            el.showPopover?.();
          }
        } catch {
          // Non-popover fallback stays visible via React state
        }
        scheduleHide();
      });
    },
    [scheduleHide]
  );

  // Never surface toast notifications while a modal <dialog> is open (top-layer discipline).
  const notify = useCallback(
    (message: string, tone: ToastTone = "info") => {
      const payload: ToastPayload = { id: Date.now(), message, tone };
      const hasOpenModal = Boolean(document.querySelector("dialog[open]"));
      if (hasOpenModal) {
        queuedRef.current = payload;
        return;
      }
      showInTopLayer(payload);
    },
    [showInTopLayer]
  );

  useEffect(() => {
    const flushIfClear = () => {
      if (!queuedRef.current) return;
      if (!document.querySelector("dialog[open]")) {
        const next = queuedRef.current;
        queuedRef.current = null;
        showInTopLayer(next);
      }
    };

    document.addEventListener("close", flushIfClear, true);
    const interval = window.setInterval(flushIfClear, 350);
    return () => {
      document.removeEventListener("close", flushIfClear, true);
      window.clearInterval(interval);
    };
  }, [showInTopLayer]);

  useEffect(() => clearTimer, [clearTimer]);

  const Icon =
    toast?.tone === "success"
      ? CheckCircle2
      : toast?.tone === "error"
      ? AlertCircle
      : Info;

  const toneClass =
    toast?.tone === "success"
      ? "text-accent"
      : toast?.tone === "error"
      ? "text-danger"
      : "text-support";

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div
        ref={popoverRef}
        className="ms-toast"
        role="status"
        aria-live="polite"
        onMouseEnter={clearTimer}
        onMouseLeave={scheduleHide}
        onFocus={clearTimer}
        onBlur={scheduleHide}
        {...({ popover: "manual" } as Record<string, string>)}
      >
        {toast ? (
          <>
            <Icon className={`h-5 w-5 shrink-0 ${toneClass}`} aria-hidden="true" />
            <p className="text-sm text-ink leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={hideToast}
              className="ml-auto min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-ink-muted hover:text-ink hover:bg-surface-subtle transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        ) : null}
      </div>
    </ToastContext.Provider>
  );
}

