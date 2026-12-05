"use client";
import { useTranslation } from "@/components/context/TranslationContext";

const DraftFoundDialog = ({ isOpen, onDiscard, onResume, isProject = false }) => {
    const t = useTranslation();

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
        >
            <div
                className="relative w-full max-w-md rounded-2xl border border-border bg-card text-card-foreground shadow-card p-6"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="text-xl font-bold text-foreground mb-3">
                    {t("draftFound")}
                </h2>
                <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                    {isProject ? t("unfinishedProjectDraft") : t("unfinishedPropertyDraft")}
                </p>
                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={onDiscard}
                        className="flex-1 rounded-xl border border-border bg-muted/50 py-2.5 px-4 text-base font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {t("discard")}
                    </button>
                    <button
                        type="button"
                        onClick={onResume}
                        className="flex-1 rounded-xl bg-primary py-2.5 px-4 text-base font-semibold text-primary-foreground transition-all hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {t("resume")}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DraftFoundDialog;
