"use client";
import { FiEdit2 } from "react-icons/fi";
import PreviewEmptyState from "./PreviewEmptyState";

// Chips sit in a row above the section so they never cover price or id text on small screens
const PreviewEditable = ({ actions = [], onEdit, isEmpty = false, emptyTitle, emptyText, children }) => {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-end gap-2">
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            onClick={() => onEdit(action.target)}
            className="flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <FiEdit2 className="h-4 w-4" />
            <span>{action.label}</span>
          </button>
        ))}
      </div>
      {isEmpty ? (
        <section className="bg-card border border-border shadow-card mb-7 rounded-2xl p-5 sm:p-8">
          <PreviewEmptyState title={emptyTitle} description={emptyText} />
        </section>
      ) : (
        children
      )}
    </div>
  );
};

export default PreviewEditable;
