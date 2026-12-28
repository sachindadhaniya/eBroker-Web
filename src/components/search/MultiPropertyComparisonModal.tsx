import React, { useState } from 'react';
import Image from 'next/image';

export interface ComparisonItem {
  id: number;
  type: 'property' | 'project';
  title: string;
  title_image?: string;
  city: string;
  address: string;
  price: number;
  price_formatted: string;
  rate_per_sqft_formatted: string;
  bhk: string;
  carpet_area_sqft: number;
  builtup_area_sqft: number;
  furnishing_status: string;
  facing: string;
  vastu_compliant: boolean;
  gated_society: boolean;
  rera_number?: string;
  is_rera_verified: boolean;
  maintenance_monthly: number;
  posted_by: string;
}

export interface DimensionRow {
  label: string;
  values: string[];
}

export interface DimensionCategory {
  category: string;
  rows: DimensionRow[];
}

interface MultiPropertyComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: ComparisonItem[];
  dimensions: DimensionCategory[];
  highlights?: Record<number, string[]>;
  onRemoveItem?: (id: number) => void;
}

export const MultiPropertyComparisonModal: React.FC<MultiPropertyComparisonModalProps> = ({
  isOpen,
  onClose,
  items,
  dimensions,
  highlights = {},
  onRemoveItem,
}) => {
  const [activeTab, setActiveTab] = useState<string>('ALL');

  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/70 flex items-center justify-center p-3 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="comparison-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-card text-card-foreground rounded-2xl shadow-soft-lg w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden border border-border">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/50">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary text-primary-foreground">
                4-Way Side-by-Side
              </span>
              <h2 id="comparison-modal-title" className="text-xl font-bold text-foreground">Multi-Property Comparison Matrix</h2>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Comparing {items.length} of 4 selected listings across specifications, legal checks & valuation.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison modal"
            className="w-9 h-9 rounded-full bg-card border border-border hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground shadow-soft-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div className="overflow-auto flex-1 p-6">
          <div className="min-w-[700px]">
            {/* Top Cards Row */}
            <div className="grid grid-cols-5 gap-4 pb-6 border-b border-border sticky top-0 bg-card z-10">
              <div className="col-span-1 flex flex-col justify-end pb-2">
                <span className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Property Card</span>
              </div>
              {items.map((item) => (
                <div key={item.id} className="col-span-1 bg-muted/40 rounded-xl p-3 border border-border relative group flex flex-col justify-between">
                  {onRemoveItem && (
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Remove ${item.title || 'property'} from comparison`}
                      className="absolute top-2 end-2 bg-card/90 hover:bg-danger-soft text-muted-foreground hover:text-destructive w-6 h-6 rounded-full text-xs flex items-center justify-center shadow-soft-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      title="Remove from comparison"
                    >
                      ✕
                    </button>
                  )}

                  <div>
                    <div className="w-full h-24 bg-muted rounded-lg overflow-hidden relative mb-2">
                      {item.title_image ? (
                        <Image
                          src={item.title_image}
                          alt={item.title || 'Property'}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">No Image</div>
                      )}
                      {item.is_rera_verified && (
                        <span className="absolute bottom-1 start-1 bg-success text-success-foreground text-[10px] px-1.5 py-0.5 rounded font-bold shadow">
                          ✓ RERA
                        </span>
                      )}
                    </div>
                    <h4 className="font-semibold text-foreground text-xs line-clamp-1">{item.title}</h4>
                    <p className="text-[11px] text-muted-foreground">{item.city}</p>
                  </div>

                  <div className="mt-2 pt-2 border-t border-border">
                    <p className="text-sm font-extrabold text-primary">{item.price_formatted}</p>
                    {highlights[item.id] && highlights[item.id].length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {highlights[item.id].map((badge, idx) => (
                          <span key={idx} className="bg-warning-soft text-warning text-[9px] px-1.5 py-0.5 rounded font-semibold">
                            ★ {badge}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {/* Fill remaining empty columns if < 4 */}
              {Array.from({ length: Math.max(0, 4 - items.length) }).map((_, i) => (
                <div key={`empty-${i}`} className="col-span-1 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center p-4 text-center text-muted-foreground text-xs">
                  <span>+ Empty Slot</span>
                  <span className="text-[10px] text-muted-foreground mt-1">Add property to compare</span>
                </div>
              ))}
            </div>

            {/* Matrix Categories & Rows */}
            {dimensions.map((category, catIdx) => (
              <div key={catIdx} className="mt-6">
                <div className="bg-muted px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-wide text-foreground mb-3">
                  {category.category}
                </div>
                <div className="space-y-1">
                  {category.rows.map((row, rowIdx) => (
                    <div
                      key={rowIdx}
                      className={`grid grid-cols-5 gap-4 px-4 py-2.5 rounded-lg text-xs items-center ${
                        rowIdx % 2 === 0 ? 'bg-card' : 'bg-muted/30'
                      }`}
                    >
                      <div className="col-span-1 font-medium text-muted-foreground">{row.label}</div>
                      {row.values.map((val, valIdx) => (
                        <div key={valIdx} className="col-span-1 font-semibold text-foreground break-words">
                          {val}
                        </div>
                      ))}
                      {Array.from({ length: Math.max(0, 4 - row.values.length) }).map((_, i) => (
                        <div key={`empty-val-${i}`} className="col-span-1 text-muted-foreground/40">-</div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-border bg-muted/40 flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            Export or share side-by-side specs with family or financial advisors.
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-card border border-border hover:bg-muted text-foreground text-xs font-semibold rounded-xl shadow-soft-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Print / PDF
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold rounded-xl shadow-soft-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MultiPropertyComparisonModal;
