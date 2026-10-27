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
  { value: 'INTERESTED', label: 'Interested / Qualified', color: 'bg-emerald-50 text-emerald-700 border-emerald-300' },
  { value: 'CALL_BACK_REQUESTED', label: 'Call Back Requested', color: 'bg-blue-50 text-blue-700 border-blue-300' },
  { value: 'NOT_REACHABLE', label: 'Ringing / Not Reachable', color: 'bg-amber-50 text-amber-700 border-amber-300' },
  { value: 'BUDGET_MISMATCH', label: 'Budget Mismatch', color: 'bg-purple-50 text-purple-700 border-purple-300' },
  { value: 'WRONG_NUMBER', label: 'Wrong Number', color: 'bg-rose-50 text-rose-700 border-rose-300' },
  { value: 'NOT_INTERESTED', label: 'Not Interested', color: 'bg-gray-50 text-gray-700 border-gray-300' },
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
      <div className="w-full max-w-xl h-full bg-white shadow-2xl flex flex-col overflow-hidden animate-slide-left">
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white text-lg">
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
              <p className="text-xs text-gray-300 flex items-center gap-2">
                <span>{lead.buyer_phone}</span>
                {lead.buyer_email && <span>• {lead.buyer_email}</span>}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Top Indicators: SLA & AI Intent Score */}
          <div className="grid grid-cols-2 gap-3">
            {/* 15-Minute SLA Pill */}
            <div className={`p-3.5 rounded-xl border flex items-center gap-3 ${
              slaStatus === 'MET'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : slaStatus === 'BREACHED' || slaStatus === 'ESCALATED'
                ? 'bg-rose-50 border-rose-200 text-rose-800'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}>
              {slaStatus === 'MET' ? (
                <CheckCircle className="w-6 h-6 text-emerald-600 shrink-0" />
              ) : (
                <Clock className="w-6 h-6 text-amber-600 shrink-0" />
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
            <div className={`p-3.5 rounded-xl border flex items-center gap-3 ${
              intentCategory === 'HOT'
                ? 'bg-orange-50 border-orange-200 text-orange-800'
                : intentCategory === 'WARM'
                ? 'bg-blue-50 border-blue-200 text-blue-800'
                : 'bg-gray-50 border-gray-200 text-gray-700'
            }`}>
              <TrendingUp className="w-6 h-6 text-orange-600 shrink-0" />
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider block opacity-75">AI Intent Score</span>
                <span className="text-xs font-bold">
                  {intentScore}/100 • {intentCategory}
                </span>
              </div>
            </div>
          </div>

          {/* 1-Tap Communication Bar */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <span className="text-xs font-semibold text-gray-600 block">Instant First Response (Resolves 15-Min SLA)</span>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleCall}
                className="flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg shadow-sm transition-colors text-sm"
              >
                <Phone className="w-4 h-4" /> 1-Tap Call
              </button>
              <button
                onClick={handleWhatsApp}
                className="flex items-center justify-center gap-2 py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white font-medium rounded-lg shadow-sm transition-colors text-sm"
              >
                <MessageSquare className="w-4 h-4" /> WhatsApp
              </button>
            </div>
          </div>

          {/* 3-Tier Attribution & Commercials */}
          <div className="border border-gray-200 rounded-xl p-4 bg-white space-y-3">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-blue-600" /> Lead Attribution & Preferences
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                <span className="text-gray-500 block">Platform & Touchpoint</span>
                <span className="font-semibold text-gray-800 capitalize">
                  {lead.source_platform || 'Web'} • {lead.touchpoint?.replace(/_/g, ' ') || 'Inquiry'}
                </span>
              </div>
              <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                <span className="text-gray-500 block">Campaign Attribution</span>
                <span className="font-semibold text-gray-800">
                  {lead.utm_campaign || 'Organic / Direct'}
                </span>
              </div>
              <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                <span className="text-gray-500 block">Budget Range</span>
                <span className="font-semibold text-gray-800">
                  {formatPrice(lead.budget_min)} - {formatPrice(lead.budget_max)}
                </span>
              </div>
              <div className="bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                <span className="text-gray-500 block">Requirement & Location</span>
                <span className="font-semibold text-gray-800">
                  {lead.preferred_bhk || 'Any BHK'} {lead.preferred_location ? `in ${lead.preferred_location}` : ''}
                </span>
              </div>
            </div>
          </div>

          {/* Pipeline Stage Transition */}
          <div className="border border-gray-200 rounded-xl p-4 bg-white space-y-2">
            <label className="text-xs font-bold text-gray-900 uppercase tracking-wider block">Pipeline Stage</label>
            <select
              value={lead.stage}
              onChange={(e) => onStageChange && onStageChange(lead.id, e.target.value)}
              className="w-full text-sm font-semibold border border-gray-300 rounded-lg p-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>

          {/* Post-Call Disposition & Notes */}
          <div className="border border-gray-200 rounded-xl p-4 bg-white space-y-3">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-indigo-600" /> Post-Call Disposition & Notes
            </h3>

            <div className="grid grid-cols-2 gap-1.5">
              {DISPOSITIONS.map((d) => (
                <button
                  key={d.value}
                  type="button"
                  onClick={() => setSelectedDisposition(d.value)}
                  className={`text-left p-2 rounded-lg border text-xs font-medium transition-all ${
                    selectedDisposition === d.value
                      ? `${d.color} ring-2 ring-blue-500 font-bold`
                      : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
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
              className="w-full text-xs p-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <button
              onClick={() => handleSubmitDisposition('CALL')}
              disabled={isSubmittingResponse}
              className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {isSubmittingResponse ? 'Saving...' : 'Save Disposition & Log Activity'}
            </button>

            {responseLogged && (
              <p className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" /> Disposition logged & SLA status refreshed.
              </p>
            )}
          </div>

          {/* Timeline Activities */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Activity Timeline</h3>
            <div className="space-y-2">
              {lead.activities && lead.activities.length > 0 ? (
                lead.activities.map((act) => (
                  <div key={act.id} className="p-3 bg-gray-50 border border-gray-100 rounded-lg text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-blue-700 bg-blue-100/60 px-1.5 py-0.5 rounded text-[10px]">
                        {act.activity_type}
                      </span>
                      <span className="text-[10px] text-gray-400">
                        {act.completed_at ? new Date(act.completed_at).toLocaleString('en-IN') : 'Just now'}
                      </span>
                    </div>
                    <p className="font-semibold text-gray-800">{act.summary}</p>
                    {act.description && <p className="text-gray-600 text-[11px]">{act.description}</p>}
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-400 italic">No previous activities logged yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadDetailDrawer;
