"use client";
import { FiEdit2 } from "react-icons/fi";
import { useTranslation } from "@/components/context/TranslationContext";

export const EditPill = ({ onClick, label, className = "" }) => {
    const t = useTranslation();
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label || t("edit")}
            className={`inline-flex items-center gap-1.5 shrink-0 bg-primary/10 text-primary rounded-full px-3 h-8 sm:h-9 text-xs sm:text-sm font-semibold hover:bg-primary/20 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
        >
            <FiEdit2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t("edit")}</span>
        </button>
    );
};

const PreviewCard = ({ title, isEmpty, emptyText, onEdit, editLabel, headerExtra, children }) => {
    const t = useTranslation();
    return (
        <section className="bg-card text-card-foreground rounded-2xl border border-border shadow-card p-3 sm:p-4 lg:p-5 flex flex-col gap-3 sm:gap-4">
            <div className="flex items-start gap-2">
                <div className="flex flex-1 min-w-0 flex-wrap items-center gap-2 min-h-8 sm:min-h-9">
                    {title && <h3 className="text-foreground text-base sm:text-lg font-bold leading-tight">{title}</h3>}
                    {headerExtra}
                </div>
                {/* The actions stay on the first line even when the title or chips wrap */}
                <div className="flex shrink-0 items-center gap-2 min-h-8 sm:min-h-9">
                    <EditPill onClick={onEdit} label={editLabel} />
                </div>
            </div>
            {isEmpty ? <p className="text-muted-foreground text-sm">{emptyText || t("notAdded")}</p> : children}
        </section>
    );
};

export default PreviewCard;
