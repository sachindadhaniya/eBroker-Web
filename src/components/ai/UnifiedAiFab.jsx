import React, { useState, useRef, useEffect } from "react";
import { Sparkles, Search, MessageSquare, X } from "lucide-react";
import { useTranslation } from "../context/TranslationContext";

/**
 * Unified AI FAB (Floating Action Button) Launcher
 * Consolidates AI Smart Search (vector/voice) and AI Copilot (market advisor)
 * into a single unified speed-dial FAB, preventing screen collision on mobile & desktop.
 */
export default function UnifiedAiFab({ onOpenSmartMatch, onOpenCopilot }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const t = useTranslation();

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("touchstart", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isOpen]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleSelectOption = (action) => {
    setIsOpen(false);
    if (action === "smart-match") {
      onOpenSmartMatch?.();
    } else if (action === "copilot") {
      onOpenCopilot?.();
    }
  };

  return (
    <div
      ref={menuRef}
      className="fixed bottom-6 end-4 sm:end-6 z-40 flex flex-col items-end select-none"
    >
      {/* Expandable Speed-Dial Menu */}
      {isOpen && (
        <div className="mb-3 flex flex-col items-end gap-2.5 animate-in fade-in slide-in-from-bottom-3 duration-200">
          {/* Option 1: AI Smart Match Search */}
          <button
            type="button"
            onClick={() => handleSelectOption("smart-match")}
            className="group flex items-center gap-3 bg-card hover:bg-primary/10 text-card-foreground hover:text-primary px-4 py-2.5 rounded-2xl shadow-card border border-border hover:border-primary/30 transition-all duration-200 transform hover:scale-102 active:scale-98 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            title="Search properties with natural language and voice"
          >
            <div className="flex flex-col text-end">
              <span className="text-xs font-bold text-foreground group-hover:text-primary">
                AI Smart Search
              </span>
              <span className="text-[10px] text-muted-foreground">
                Voice & natural language search
              </span>
            </div>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center text-primary-foreground shadow-md">
              <Search className="w-4 h-4" />
            </div>
          </button>

          {/* Option 2: AI Property Advisor / Copilot */}
          <button
            type="button"
            onClick={() => handleSelectOption("copilot")}
            className="group flex items-center gap-3 bg-card hover:bg-primary/10 text-card-foreground hover:text-primary px-4 py-2.5 rounded-2xl shadow-card border border-border hover:border-primary/30 transition-all duration-200 transform hover:scale-102 active:scale-98 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            title="Chat with Square29 Real Estate AI Advisor"
          >
            <div className="flex flex-col text-end">
              <span className="text-xs font-bold text-foreground group-hover:text-primary">
                AI Real Estate Advisor
              </span>
              <span className="text-[10px] text-muted-foreground">
                Pricing, RERA & market advice
              </span>
            </div>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--primary-color)] to-[var(--primary-color-dark)] flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-4 h-4 text-amber-300" />
            </div>
          </button>
        </div>
      )}

      {/* Main Consolidated AI FAB Launcher */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close Square29 AI Assistant" : "Square29 AI Assistant"}
        className={`group relative flex items-center gap-2 px-4 py-3 [html[data-detail-ai-compact]_&]:px-3 [html[data-detail-ai-compact]_&>span]:hidden rounded-full text-white shadow-card hover:shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          isOpen
            ? "bg-slate-900 hover:bg-slate-800"
            : "bg-gradient-to-r from-[var(--primary-color)] to-[var(--primary-color-dark)] hover:opacity-95 ring-2 ring-white/20"
        }`}
      >
        {isOpen ? (
          <>
            <X className="w-5 h-5 text-white transition-transform duration-200 rotate-90 group-hover:rotate-180" />
            <span className="text-xs font-bold tracking-wide">Close</span>
          </>
        ) : (
          <>
            <div className="relative">
              <Sparkles className="w-5 h-5 text-amber-300 animate-spin-slow" />
              <span className="absolute -top-1 -end-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </div>
            <span className="text-xs font-bold tracking-wide">Square29 AI</span>
          </>
        )}
      </button>
    </div>
  );
}
