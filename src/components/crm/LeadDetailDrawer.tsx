import React, { useState } from 'react';
import {
  X, Phone, MessageSquare, Clock, AlertTriangle, CheckCircle,
  TrendingUp, User, Building, MapPin, Tag, Calendar, FileText, Send
} from 'lucide-react';

interface LeadActivity {
  id: number;
  activity_type: string;
  summary: string;
  description?: string;
  call_disposition?: string;
  completed_at?: string;
}

interface CrmLeadData {
  id: number;
  buyer_name: string;
  buyer_phone: string;
  buyer_email?: string;
  stage: string;
  ai_intent_score?: number;
  intent_category?: string;
  sla_status?: string;
  sla_due_at?: string;
  first_responded_at?: string;
  source_platform?: string;
  touchpoint?: string;
  utm_campaign?: string;
  merged_inquiries_count?: number;
  deal_value?: number;
  budget_min?: number;
  budget_max?: number;
  preferred_bhk?: string;
  preferred_location?: string;
  project?: { title?: string; name?: string };
  assigned_staff?: { name?: string; email?: string };
  activities?: LeadActivity[];
  notes?: string;
}

interface Props {
  lead: CrmLeadData | null;
  isOpen: boolean;
  onClose: () => void;
  onStageChange?: (leadId: number, newStage: string) => void;
  onRecordResponse?: (leadId: number, channel: string, disposition: string, notes: string) => void;
}

const STAGES = [
  'NEW',
  'ASSIGNED',
  'CONTACTED',
  'QUALIFIED',
  'SITE_VISIT_SCHEDULED',
  'NEGOTIATION',
  'DEAL_WON',
  'LOST',
];

const DISPOSITIONS = [
  { value: 'INTERESTED', label: 'Interested / Qualified', color: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40' },
  { value: 'CALL_BACK_REQUESTED', label: 'Call Back Requested', color: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/40' },
  { value: 'NOT_REACHABLE', label: 'Ringing / Not Reachable', color: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40' },
  { value: 'BUDGET_MISMATCH', label: 'Budget Mismatch', color: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/40' },
  { value: 'WRONG_NUMBER', label: 'Wrong Number', color: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40' },
  { value: 'NOT_INTERESTED', label: 'Not Interested', color: 'bg-muted text-muted-foreground border-border' },
];

export const LeadDetailDrawer: React.FC<Props> = ({
  lead,
  isOpen,
  onClose,
  onStageChange,
  onRecordResponse,
}) => {
  const [selectedDisposition, setSelectedDisposition] = useState<string>('INTERESTED');
  const [responseNotes, setResponseNotes] = useState<string>('');
  const [isSubmittingResponse, setIsSubmittingResponse] = useState<boolean>(false);
  const [responseLogged, setResponseLogged] = useState<boolean>(false);

  if (!isOpen || !lead) return null;

  const intentCategory = lead.intent_category || 'WARM';
  const intentScore = lead.ai_intent_score ?? 60;
  const slaStatus = lead.sla_status || 'PENDING';

  const formatPrice = (val?: number) => {
    if (!val) return '₹0';
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)} L`;
    return `₹${val.toLocaleString('en-IN')}`;
  };

  const handleCall = () => {
    window.location.href = `tel:${lead.buyer_phone}`;
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(`Hello ${lead.buyer_name}, this is regarding your inquiry for ${lead.project?.title || 'our real estate project'}. How may I assist you today?`);
    window.open(`https://wa.me/91${lead.buyer_phone.replace(/\D/g, '').slice(-10)}?text=${text}`, '_blank');
  };

  const handleSubmitDisposition = async (channel: string) => {
    setIsSubmittingResponse(true);
    try {
      if (onRecordResponse) {
        await onRecordResponse(lead.id, channel, selectedDisposition, responseNotes);
      }
      setResponseLogged(true);
      setTimeout(() => setResponseLogged(false), 3000);
      setResponseNotes('');
    } finally {
      setIsSubmittingResponse(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm transition-opacity">
      <div className="w-full max-w-xl h-full bg-card text-card-foreground border-s border-border shadow-soft-lg flex flex-col overflow-hidden animate-slide-left">
        {/* Header */}
        <div className="p-5 border-b border-border flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center font-bold text-white text-lg">
              {lead.buyer_name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-bold flex items-center gap-2">
                {lead.buyer_name}
                {lead.merged_inquiries_count && lead.merged_inquiries_count > 1 ? (
                  <span className="text-xs bg-indigo-500/30 text-indigo-200 border border-indigo-400/40 px-2 py-0.5 rounded-full font-medium">
                    Merged {lead.merged_inquiries_count}x
                  </span>
                ) : null}
              </h2>
              <p className="text-xs text-slate-300 flex items-center gap-2">
                <span>{lead.buyer_phone}</span>
                {lead.buyer_email && <span>• {lead.buyer_email}</span>}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close drawer"
            className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 bg-background/40">
          {/* Top Indicators: SLA & AI Intent Score */}
          <div className="grid grid-cols-2 gap-3">
            {/* 15-Minute SLA Pill */}
            <div className={`p-3.5 rounded-2xl border flex items-center gap-3 ${
              slaStatus === 'MET'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : slaStatus === 'BREACHED' || slaStatus === 'ESCALATED'
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
            }`}>
              {slaStatus === 'MET' ? (
                <CheckCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
              ) : (
                <Clock className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0" />
              )}
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider block opacity-75">15-Min Response SLA</span>
                <span className="text-xs font-bold">
                  {slaStatus === 'MET'
                    ? 'Responded in SLA'
                    : slaStatus === 'BREACHED'
                    ? 'SLA Breached (>15m)'
                    : slaStatus === 'ESCALATED'
                    ? 'Breached & Escalated'
                    : 'Response Pending'}
                </span>
              </div>
            </div>

            {/* AI Intent Score */}
            <div className={`p-3.5 rounded-2xl border flex items-center gap-3 ${
              intentCategory === 'HOT'
                ? 'bg-orange-500/10 border-orange-500/30 text-orange-700 dark:text-orange-300'
                : intentCategory === 'WARM'
                ? 'bg-blue-500/10 border-blue-500/30 text-blue-700 dark:text-blue-300'
                : 'bg-muted border-border text-muted-foreground'
            }`}>
              <TrendingUp className="w-6 h-6 text-orange-600 dark:text-orange-400 shrink-0" />
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider block opacity-75">AI Intent Score</span>
                <span className="text-xs font-bold">
                  {intentScore}/100 • {intentCategory}
                </span>
              </div>
            </div>
          </div>

          {/* 1-Tap Communication Bar */}
          <div className="p-4 bg-card border border-border rounded-2xl shadow-card space-y-3">
            <span className="text-xs font-semibold text-muted-foreground block">Instant First Response (Resolves 15-Min SLA)</span>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleCall}
                className="flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl shadow-soft-sm transition-colors text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Phone className="w-4 h-4" /> 1-Tap Call
              </button>
              <button
                onClick={handleWhatsApp}
                className="flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-medium rounded-xl shadow-soft-sm transition-colors text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <MessageSquare className="w-4 h-4" /> WhatsApp
              </button>
            </div>
          </div>

          {/* 3-Tier Attribution & Commercials */}
          <div className="border border-border rounded-2xl p-4 bg-card shadow-card space-y-3">
            <h3 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-primary" /> Lead Attribution & Preferences
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-muted/60 p-2.5 rounded-xl border border-border">
                <span className="text-muted-foreground block">Platform & Touchpoint</span>
                <span className="font-semibold text-foreground capitalize">
                  {lead.source_platform || 'Web'} • {lead.touchpoint?.replace(/_/g, ' ') || 'Inquiry'}
                </span>
              </div>
              <div className="bg-muted/60 p-2.5 rounded-xl border border-border">
                <span className="text-muted-foreground block">Campaign Attribution</span>
                <span className="font-semibold text-foreground">
                  {lead.utm_campaign || 'Organic / Direct'}
                </span>
              </div>
              <div className="bg-muted/60 p-2.5 rounded-xl border border-border">
                <span className="text-muted-foreground block">Budget Range</span>
                <span className="font-semibold text-foreground">
                  {formatPrice(lead.budget_min)} - {formatPrice(lead.budget_max)}
                </span>
              </div>
              <div className="bg-muted/60 p-2.5 rounded-xl border border-border">
                <span className="text-muted-foreground block">Requirement & Location</span>
                <span className="font-semibold text-foreground">
                  {lead.preferred_bhk || 'Any BHK'} {lead.preferred_location ? `in ${lead.preferred_location}` : ''}
                </span>
              </div>
            </div>
          </div>

          {/* Pipeline Stage Transition */}
          <div className="border border-border rounded-2xl p-4 bg-card shadow-card space-y-2">
            <label className="text-xs font-bold text-foreground uppercase tracking-wider block">Pipeline Stage</label>
            <select
              value={lead.stage}
              onChange={(e) => onStageChange && onStageChange(lead.id, e.target.value)}
              className="w-full text-sm font-semibold border border-input rounded-xl p-2.5 bg-background text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>

          {/* Post-Call Disposition & Notes */}
          <div className="border border-border rounded-2xl p-4 bg-card shadow-card space-y-3">
            <h3 className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-primary" /> Post-Call Disposition & Notes
            </h3>

            <div className="grid grid-cols-2 gap-1.5">
              {DISPOSITIONS.map((d) => (
                <button
                  key={d.value}
                  type="button"
                  onClick={() => setSelectedDisposition(d.value)}
                  className={`text-start p-2 rounded-xl border text-xs font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    selectedDisposition === d.value
                      ? `${d.color} ring-2 ring-ring font-bold`
                      : 'bg-background border-border text-muted-foreground hover:bg-muted'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <textarea
              rows={2}
              value={responseNotes}
              onChange={(e) => setResponseNotes(e.target.value)}
              placeholder="Add call notes or next action steps..."
              className="w-full text-xs p-2.5 border border-input bg-background text-foreground placeholder:text-muted-foreground rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />

            <button
              onClick={() => handleSubmitDisposition('CALL')}
              disabled={isSubmittingResponse}
              className="w-full py-2.5 bg-primary hover:opacity-90 text-primary-foreground rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-opacity disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Send className="w-3.5 h-3.5" />
              {isSubmittingResponse ? 'Saving...' : 'Save Disposition & Log Activity'}
            </button>

            {responseLogged && (
              <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" /> Disposition logged & SLA status refreshed.
              </p>
            )}
          </div>

          {/* Timeline Activities */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-foreground uppercase tracking-wider">Activity Timeline</h3>
            <div className="space-y-2">
              {lead.activities && lead.activities.length > 0 ? (
                lead.activities.map((act) => (
                  <div key={act.id} className="p-3 bg-card border border-border rounded-xl text-xs space-y-1 shadow-soft-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded text-[10px]">
                        {act.activity_type}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {act.completed_at ? new Date(act.completed_at).toLocaleString('en-IN') : 'Just now'}
                      </span>
                    </div>
                    <p className="font-semibold text-foreground">{act.summary}</p>
                    {act.description && <p className="text-muted-foreground text-[11px]">{act.description}</p>}
                  </div>
                ))
              ) : (
                <p className="text-xs text-muted-foreground italic">No previous activities logged yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadDetailDrawer;
