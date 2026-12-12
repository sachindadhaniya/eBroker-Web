import React from 'react';
import Image from 'next/image';
import { X, QrCode, ShieldCheck, MapPin, Calendar, Clock, Download, Share2, User, Building } from 'lucide-react';

interface GatePassProps {
  isOpen: boolean;
  onClose: () => void;
  passData: {
    gate_pass_qr_token: string;
    gate_pass_pin?: string;
    visitor_name: string;
    visitor_phone: string;
    visit_date: string;
    time_slot: string;
    project_title?: string;
    project_location?: string;
    channel_partner_name?: string;
    channel_partner_code?: string;
    status: string;
  } | null;
}

export const SiteVisitGatePassModal: React.FC<GatePassProps> = ({ isOpen, onClose, passData }) => {
  if (!isOpen || !passData) return null;

  // Generate QR Code URL using public QR generator API
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
    JSON.stringify({
      token: passData.gate_pass_qr_token,
      name: passData.visitor_name,
      phone: passData.visitor_phone,
      slot: passData.time_slot,
      date: passData.visit_date,
    })
  )}`;

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      `*Site Visit QR Gate-Pass*\n` +
      `Project: ${passData.project_title || 'Builder Project'}\n` +
      `Visitor: ${passData.visitor_name}\n` +
      `Date & Slot: ${passData.visit_date} (${passData.time_slot})\n` +
      `Gate-Pass Token: ${passData.gate_pass_qr_token}\n` +
      `Security PIN: ${passData.gate_pass_pin || 'N/A'}\n` +
      `Please show this QR Gate-Pass at the project entrance site office.`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="bg-card text-card-foreground rounded-2xl max-w-md w-full overflow-hidden shadow-soft-lg border border-border flex flex-col">
        {/* Pass Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute end-4 top-4 text-slate-300 hover:text-white p-1.5 rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Verified Digital Gate-Pass
            </span>
          </div>
          <h2 className="text-xl font-black">{passData.project_title || 'Project Experience Center'}</h2>
          <p className="text-xs text-slate-300 flex items-center gap-1 mt-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400" /> {passData.project_location || 'Sales Gallery, Site Entrance'}
          </p>
        </div>

        {/* Pass Body with Scannable QR */}
        <div className="p-6 space-y-6 text-center">
          {/* QR Container */}
          <div className="inline-block p-4 bg-muted/50 border-2 border-dashed border-primary/30 rounded-2xl shadow-inner relative">
            <Image
              src={qrUrl}
              alt="Site Visit QR Code"
              width={176}
              height={176}
              unoptimized
              className="w-44 h-44 mx-auto object-contain rounded-lg bg-white p-1"
            />
            <div className="mt-2 text-[11px] font-mono font-bold text-muted-foreground tracking-wider">
              {passData.gate_pass_qr_token}
            </div>
            {passData.gate_pass_pin && (
              <div className="mt-1 text-xs font-bold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full inline-block">
                PIN: {passData.gate_pass_pin}
              </div>
            )}
          </div>

          {/* Visitor Details */}
          <div className="bg-muted/50 rounded-xl p-4 text-start space-y-2 border border-border text-xs">
            <div className="flex justify-between items-center pb-2 border-b border-border">
              <span className="text-muted-foreground flex items-center gap-1">
                <User className="w-3.5 h-3.5" /> Visitor Name:
              </span>
              <span className="font-bold text-foreground">{passData.visitor_name}</span>
            </div>
            <div className="flex justify-between items-center pb-2 border-b border-border">
              <span className="text-muted-foreground flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Date & Slot:
              </span>
              <span className="font-semibold text-foreground">
                {passData.visit_date} ({passData.time_slot})
              </span>
            </div>
            {passData.channel_partner_name && (
              <div className="flex justify-between items-center pt-1 text-primary font-semibold">
                <span className="flex items-center gap-1 text-[11px]">
                  <Building className="w-3.5 h-3.5" /> Channel Partner:
                </span>
                <span className="text-[11px] bg-primary/10 px-2 py-0.5 rounded-md">
                  {passData.channel_partner_name} {passData.channel_partner_code ? `(${passData.channel_partner_code})` : ''}
                </span>
              </div>
            )}
          </div>

          <p className="text-[11px] text-muted-foreground">
            Show this QR code at the site office gate. Staff will scan it to verify entry and activate registration.
          </p>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-muted/40 border-t border-border flex items-center gap-3">
          <button
            onClick={() => window.print()}
            className="flex-1 py-2.5 px-4 bg-background border border-border hover:bg-muted text-foreground font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Download className="w-4 h-4" /> Print / Save
          </button>
          <button
            onClick={handleShareWhatsApp}
            className="flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Share2 className="w-4 h-4" /> Share WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
};

export default SiteVisitGatePassModal;
