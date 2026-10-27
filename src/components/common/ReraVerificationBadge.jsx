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
        onClick={() => setShowModal(true)}
        className={`inline-flex items-center gap-1.5 rounded-full font-bold transition-all shadow-2xs hover:shadow-sm ${
          size === 'sm'
            ? 'px-2 py-0.5 text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
            : size === 'lg'
            ? 'px-4 py-2 text-sm bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-emerald-500/20 hover:from-emerald-700 hover:to-teal-800'
            : 'px-3 py-1 text-xs bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100'
        }`}
        title="View Government RERA Verification Certificate"
      >
        <ShieldCheck className={size === 'sm' ? 'w-3.5 h-3.5 text-emerald-600' : 'w-4 h-4'} />
        <span>RERA VERIFIED</span>
        <span className="font-mono text-[10px] opacity-75">#{reraNumber.split('/').pop() || reraNumber}</span>
      </button>

      {/* Details & Official Certificate Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Government Certified Project
                </span>
                <h4 className="text-base font-bold text-gray-900 mt-1">Official RERA Verification</h4>
              </div>
            </div>

            <p className="text-xs text-gray-600 mb-4 leading-relaxed">
              This property has been officially validated against the Real Estate Regulatory Authority registry.
            </p>

            {/* Verification Specs */}
            <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100 space-y-2.5 text-xs mb-4">
              <div>
                <span className="text-gray-400 block text-[10px] uppercase font-semibold">Registration Number</span>
                <span className="font-mono font-bold text-gray-900 break-all">{reraNumber}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-200">
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-semibold">Promoter / Developer</span>
                  <span className="font-semibold text-gray-800">{promoterName}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-semibold">Validity Until</span>
                  <span className="font-semibold text-emerald-700">{validUntil}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2">
              <a
                href={certificateUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 transition"
              >
                <FileText className="w-4 h-4" /> Download Official RERA Certificate (PDF) <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <button
                onClick={() => setShowModal(false)}
                className="w-full py-2.5 rounded-xl text-xs font-semibold border border-gray-200 text-gray-700 hover:bg-gray-50 transition"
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
