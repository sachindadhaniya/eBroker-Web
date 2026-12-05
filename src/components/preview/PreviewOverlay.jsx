"use client";
import { useEffect, useRef } from "react";
import { IoClose } from "react-icons/io5";
import { useTranslation } from "@/components/context/TranslationContext";

const PreviewOverlay = ({ onClose, children }) => {
  const t = useTranslation();

  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  // Read through a ref so a parent re-render handing us a new onClose doesn't re-run the effect
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    closeButtonRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current?.contains(e.target)) return;
      // Keep Tab inside the dialog so the form underneath (Submit, Save as draft) can't be reached
      const focusable = dialogRef.current.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && e.target === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && e.target === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    // Lock the page behind the overlay so touch scrolling stays inside it
    document.body.classList.add("overflow-hidden");
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.classList.remove("overflow-hidden");
      previouslyFocused?.focus?.();
    };
  }, []);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={t("listingPreview")}
      className="fixed inset-0 z-50 flex h-dvh flex-col bg-background text-foreground"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border bg-card px-3 py-2 sm:px-4 sm:py-3">
        <div className="flex min-w-0 flex-col">
          <h2 className="truncate text-base font-bold text-foreground sm:text-lg">{t("listingPreview")}</h2>
          <p className="text-xs text-muted-foreground sm:text-sm">{t("listingPreviewHint")}</p>
        </div>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label={t("closePreview")}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <IoClose size={22} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="container mx-auto px-3 py-4 sm:py-6">{children}</div>
      </div>
    </div>
  );
};

export default PreviewOverlay;
