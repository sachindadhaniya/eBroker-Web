import React, { useState } from 'react';
import { ShieldCheck, ExternalLink, AlertTriangle, FileText, X, CheckCircle2 } from 'lucide-react';

export default function ReraVerificationBadge({
  reraNumber = 'PR/GJ/AHMEDABAD/AHMEDABAD-CITY/AUDA/RAA0001/2026',
  promoterName = 'Adani Realty Pvt. Ltd.',
  validUntil = '31 Dec 2028',
  certificateUrl = 'https://gujrera.gujarat.gov.in',
  size = 'md', // 'sm', 'md', 'lg'
}) {
  const [showModal, setShowModal] = useState(false);

  if (!reraNumber) return null;

  return (
    <>
      {/* Clickable Badge */}
      <button
        type="button"
        onClick={() => setShowModal(true)}
        className={`inline-flex items-center gap-1.5 rounded-full font-bold transition-all shadow-xs hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          size === 'sm'
            ? 'px-2 py-0.5 text-[10px] bg-success/10 text-success border border-success/25 hover:bg-success/15'
            : size === 'lg'
            ? 'px-4 py-2 text-sm bg-success text-success-foreground hover:bg-success/90 shadow-sm'
            : 'px-3 py-1 text-xs bg-success/10 text-success border border-success/30 hover:bg-success/15'
        }`}
        title="View Government RERA Verification Certificate"
      >
        <ShieldCheck className={size === 'sm' ? 'w-3.5 h-3.5 text-success' : 'w-4 h-4'} />
        <span>RERA VERIFIED</span>
        <span className="font-mono text-[10px] opacity-80">#{reraNumber.split('/').pop() || reraNumber}</span>
      </button>

      {/* Details & Official Certificate Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card text-card-foreground rounded-2xl max-w-md w-full p-6 shadow-card border border-border relative">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              aria-label="Close RERA details"
              className="absolute top-4 end-4 p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-success/15 text-success flex items-center justify-center">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-success bg-success/10 px-2 py-0.5 rounded-full border border-success/20">
                  Government Certified Project
                </span>
                <h4 className="text-base font-bold text-foreground mt-1">Official RERA Verification</h4>
              </div>
            </div>

            <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
              This property has been officially validated against the Real Estate Regulatory Authority registry.
            </p>

            {/* Verification Specs */}
            <div className="bg-muted/50 rounded-2xl p-4 border border-border space-y-2.5 text-xs mb-4">
              <div>
                <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Registration Number</span>
                <span className="font-mono font-bold text-foreground break-all">{reraNumber}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border">
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Promoter / Developer</span>
                  <span className="font-semibold text-foreground">{promoterName}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[10px] uppercase font-semibold">Validity Until</span>
                  <span className="font-semibold text-success">{validUntil}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2">
              <a
                href={certificateUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-primary text-primary-foreground hover:bg-primary/90 flex items-center justify-center gap-2 shadow-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <FileText className="w-4 h-4" /> Download Official RERA Certificate (PDF) <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="w-full py-2.5 rounded-xl text-xs font-semibold border border-border bg-card text-foreground hover:bg-muted transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
