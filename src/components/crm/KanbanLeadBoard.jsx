import React, { useState } from 'react';
import { 
  Users, Flame, Phone, MessageSquare, Calendar, ChevronRight, 
  DollarSign, MapPin, Search, Filter, Plus, Clock, CheckCircle2, 
  XCircle, ArrowRightLeft, MoreVertical, AlertTriangle, ShieldCheck
} from 'lucide-react';
import LeadDetailDrawer from './LeadDetailDrawer';

const STAGE_CONFIG = {
  NEW: { label: 'New Inquiries', color: 'border-blue-500 bg-blue-500/10 text-blue-600 dark:text-blue-400', badge: 'bg-blue-500/15 text-blue-700 dark:text-blue-300' },
  ASSIGNED: { label: 'Assigned', color: 'border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400', badge: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300' },
  CONTACTED: { label: 'Contacted', color: 'border-cyan-500 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400', badge: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300' },
  QUALIFIED: { label: 'Qualified', color: 'border-teal-500 bg-teal-500/10 text-teal-600 dark:text-teal-400', badge: 'bg-teal-500/15 text-teal-700 dark:text-teal-300' },
  SITE_VISIT_SCHEDULED: { label: 'Site Visit', color: 'border-purple-500 bg-purple-500/10 text-purple-600 dark:text-purple-400', badge: 'bg-purple-500/15 text-purple-700 dark:text-purple-300' },
  NEGOTIATION: { label: 'Negotiation', color: 'border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400', badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  DEAL_WON: { label: 'Deal Won', color: 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400', badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
  LOST: { label: 'Lost / Inactive', color: 'border-border bg-muted text-muted-foreground', badge: 'bg-muted text-muted-foreground' },
};

const SAMPLE_LEADS = {
  NEW: [
    {
      id: 101,
      customerName: 'Aarav Sharma',
      buyer_name: 'Aarav Sharma',
      phone: '+91 98251 22345',
      buyer_phone: '9825122345',
      propertyTitle: 'Signature Elite 3BHK',
      budgetMin: 8500000,
      budgetMax: 9500000,
      location: 'Bodakdev, Ahmedabad',
      score: 85,
      ai_intent_score: 85,
      intent_category: 'HOT',
      sla_status: 'PENDING',
      source: 'WEB',
      source_platform: 'web',
      touchpoint: 'gated_brochure_download',
      utm_campaign: 'DiwaliLaunch2026',
      merged_inquiries_count: 2,
      lastContacted: '8 mins ago',
      dealValue: 9000000,
      stage: 'NEW'
    },
    {
      id: 102,
      customerName: 'Meera Patel',
      buyer_name: 'Meera Patel',
      phone: '+91 94280 11990',
      buyer_phone: '9428011990',
      propertyTitle: 'Prestige Skyline Penthouse',
      budgetMin: 15000000,
      budgetMax: 18000000,
      location: 'SG Highway',
      score: 92,
      ai_intent_score: 92,
      intent_category: 'HOT',
      sla_status: 'MET',
      source: 'WHATSAPP',
      source_platform: 'whatsapp',
      touchpoint: 'whatsapp_cost_sheet',
      utm_campaign: 'LuxuryRealtyAds',
      merged_inquiries_count: 1,
      lastContacted: '2 hours ago',
      dealValue: 16500000,
      stage: 'NEW'
    }
  ],
  ASSIGNED: [
    {
      id: 103,
      customerName: 'Vikram Rajput',
      buyer_name: 'Vikram Rajput',
      phone: '+91 99090 33441',
      buyer_phone: '9909033441',
      propertyTitle: 'Godrej Palm Grove 2BHK',
      budgetMin: 5000000,
      budgetMax: 5500000,
      location: 'Jagatpur',
      score: 65,
      ai_intent_score: 65,
      intent_category: 'WARM',
      sla_status: 'BREACHED',
      source: 'DIRECT',
      source_platform: 'web',
      touchpoint: 'inquiry_form',
      lastContacted: '22 mins ago',
      dealValue: 5200000,
      stage: 'ASSIGNED'
    }
  ],
  CONTACTED: [
    {
      id: 104,
      customerName: 'Dr. Ramesh Joshi',
      buyer_name: 'Dr. Ramesh Joshi',
      phone: '+91 97129 88712',
      buyer_phone: '9712988712',
      propertyTitle: 'Prestige Falcon City 4BHK',
      budgetMin: 22000000,
      budgetMax: 25000000,
      location: 'South Bopal',
      score: 78,
      ai_intent_score: 78,
      intent_category: 'HOT',
      sla_status: 'MET',
      source: 'CAMPAIGN',
      source_platform: 'landing_page',
      touchpoint: 'schedule_visit_form',
      lastContacted: 'Called & Interested',
      dealValue: 24000000,
      stage: 'CONTACTED'
    }
  ],
  QUALIFIED: [],
  SITE_VISIT_SCHEDULED: [
    {
      id: 105,
      customerName: 'Sunita Desai',
      buyer_name: 'Sunita Desai',
      phone: '+91 98980 44556',
      buyer_phone: '9898044556',
      propertyTitle: 'Iscon Platinum 3BHK',
      budgetMin: 11000000,
      budgetMax: 12000000,
      location: 'Bopal Cross Roads',
      score: 95,
      ai_intent_score: 95,
      intent_category: 'HOT',
      sla_status: 'MET',
      source: 'WALK_IN',
      source_platform: 'direct',
      touchpoint: 'office_walkin',
      lastContacted: 'Site Visit Confirmed for Tomorrow 11 AM',
      dealValue: 11500000,
      stage: 'SITE_VISIT_SCHEDULED'
    }
  ],
  NEGOTIATION: [],
  DEAL_WON: [
    {
      id: 106,
      customerName: 'Harshil Shah',
      buyer_name: 'Harshil Shah',
      phone: '+91 98240 66789',
      buyer_phone: '9824066789',
      propertyTitle: 'Goyal Orchid 2BHK',
      budgetMin: 6500000,
      budgetMax: 7000000,
      location: 'Makarba',
      score: 100,
      ai_intent_score: 100,
      intent_category: 'HOT',
      sla_status: 'MET',
      source: 'WHATSAPP',
      source_platform: 'whatsapp',
      touchpoint: 'whatsapp_cost_sheet',
      lastContacted: 'Agreement Registered',
      dealValue: 6800000,
      stage: 'DEAL_WON'
    }
  ],
  LOST: []
};

export default function KanbanLeadBoard({
  initialData = SAMPLE_LEADS,
  onStageChange,
  onScheduleVisit,
  onRecordResponse,
  activeWorkspace = 'all' // 'agent', 'agency', 'builder', 'builder_team', 'all'
}) {
  const [boardData, setBoardData] = useState(initialData);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLead, setSelectedLead] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [workspaceFilter, setWorkspaceFilter] = useState(activeWorkspace);

  const stages = Object.keys(STAGE_CONFIG);

  const handleOpenLead = (lead) => {
    // Normalize format
    const normalized = {
      ...lead,
      buyer_name: lead.buyer_name || lead.customerName,
      buyer_phone: lead.buyer_phone || lead.phone,
      project: { title: lead.propertyTitle },
      budget_min: lead.budgetMin || lead.budget_min,
      budget_max: lead.budgetMax || lead.budget_max,
      deal_value: lead.dealValue || lead.deal_value,
      activities: lead.activities || [
        {
          id: 1,
          activity_type: 'INQUIRY_CREATED',
          summary: `Captured via ${lead.touchpoint || 'inquiry form'} on ${lead.source_platform || 'web'}`,
          completed_at: new Date().toISOString()
        }
      ]
    };
    setSelectedLead(normalized);
    setIsDrawerOpen(true);
  };

  const handleMoveStage = (lead, targetStage) => {
    const currentStage = lead.currentStage || lead.stage;
    if (currentStage === targetStage) return;

    setBoardData(prev => {
      const nextBoard = { ...prev };
      // Remove from old stage
      nextBoard[currentStage] = (nextBoard[currentStage] || []).filter(l => l.id !== lead.id);
      // Add to new stage
      const updatedLead = { ...lead, currentStage: targetStage, stage: targetStage };
      nextBoard[targetStage] = [updatedLead, ...(nextBoard[targetStage] || [])];
      return nextBoard;
    });

    if (selectedLead && selectedLead.id === lead.id) {
      setSelectedLead(prev => ({ ...prev, stage: targetStage }));
    }

    onStageChange?.(lead.id, targetStage);
  };

  const handleRecordResponseInBoard = async (leadId, channel, disposition, notes) => {
    if (onRecordResponse) {
      await onRecordResponse(leadId, channel, disposition, notes);
    }
    // Update local state to show MET
    setBoardData(prev => {
      const nextBoard = { ...prev };
      Object.keys(nextBoard).forEach(st => {
        nextBoard[st] = (nextBoard[st] || []).map(l => {
          if (l.id === leadId) {
            return {
              ...l,
              sla_status: 'MET',
              last_disposition: disposition,
              lastContacted: `Just now via ${channel}`
            };
          }
          return l;
        });
      });
      return nextBoard;
    });
    if (selectedLead && selectedLead.id === leadId) {
      setSelectedLead(prev => ({ ...prev, sla_status: 'MET' }));
    }
  };

  const getScoreBadge = (score, category) => {
    const cat = category || (score >= 75 ? 'HOT' : score >= 40 ? 'WARM' : 'COLD');
    if (cat === 'HOT') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-orange-700 dark:text-orange-300 bg-orange-500/15 px-2 py-0.5 rounded-full">
          <Flame className="w-3 h-3 fill-orange-500 text-orange-500" /> Hot ({score})
        </span>
      );
    }
    if (cat === 'WARM') {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-500/15 px-2 py-0.5 rounded-full">
          Warm ({score})
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
        Cold ({score})
      </span>
    );
  };

  const getSlaBadge = (status) => {
    if (status === 'MET') {
      return (
        <span className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 px-1.5 py-0.5 rounded">
          <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" /> SLA Met
        </span>
      );
    }
    if (status === 'BREACHED' || status === 'ESCALATED') {
      return (
        <span className="inline-flex items-center gap-1 text-[9px] font-bold text-rose-700 dark:text-rose-300 bg-rose-500/15 px-1.5 py-0.5 rounded animate-pulse">
          <AlertTriangle className="w-2.5 h-2.5 text-rose-600 dark:text-rose-400" /> Breached
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[9px] font-bold text-amber-700 dark:text-amber-300 bg-amber-500/15 px-1.5 py-0.5 rounded">
        <Clock className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" /> 15m SLA
      </span>
    );
  };

  const formatLakhs = (val) => {
    if (!val) return '₹0';
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)} L`;
    return `₹${val.toLocaleString('en-IN')}`;
  };

  // Compute metrics
  let totalCount = 0;
  let totalVal = 0;
  let hotCount = 0;
  let metCount = 0;
  let breachedCount = 0;

  Object.values(boardData).forEach(leads => {
    (leads || []).forEach(l => {
      totalCount++;
      totalVal += (l.dealValue || l.deal_value || 0);
      if ((l.intent_category || (l.score >= 75 ? 'HOT' : '')) === 'HOT') hotCount++;
      if (l.sla_status === 'MET') metCount++;
      if (l.sla_status === 'BREACHED' || l.sla_status === 'ESCALATED') breachedCount++;
    });
  });

  const respondedTotal = metCount + breachedCount;
  const slaCompliance = respondedTotal > 0 ? Math.round((metCount / respondedTotal) * 100) : 100;

  return (
    <div className="bg-background/60 min-h-[600px] rounded-2xl p-6 border border-border shadow-card space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card p-4 rounded-2xl border border-border shadow-card">
          <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">Total Active Leads</span>
          <span className="text-2xl font-black text-foreground">{totalCount}</span>
        </div>
        <div className="bg-card p-4 rounded-2xl border border-border shadow-card">
          <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">15-Min SLA Compliance</span>
          <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{slaCompliance}%</span>
        </div>
        <div className="bg-card p-4 rounded-2xl border border-border shadow-card">
          <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">High-Intent Leads (Hot)</span>
          <span className="text-2xl font-black text-orange-600 dark:text-orange-400">{hotCount}</span>
        </div>
        <div className="bg-card p-4 rounded-2xl border border-border shadow-card">
          <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block">Pipeline Deal Value</span>
          <span className="text-2xl font-black text-primary">{formatLakhs(totalVal)}</span>
        </div>
      </div>

      {/* Top Bar: Search, Stats, Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" /> Enterprise Multi-Role Lead CRM & 15-Min SLA
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Real-time pipeline synchronization across Agent, Agency Fleet, Builder Developer & Sales Rep workspaces.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Workspace Filter Chips */}
          <div className="flex items-center bg-muted p-0.5 rounded-xl border border-border">
            {[
              { id: 'all', label: 'All Roles' },
              { id: 'agent', label: 'Agent' },
              { id: 'agency', label: 'Agency' },
              { id: 'builder', label: 'Builder' },
              { id: 'builder_team', label: 'Sales Team' }
            ].map((ws) => (
              <button
                key={ws.id}
                type="button"
                onClick={() => setWorkspaceFilter(ws.id)}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  workspaceFilter === ws.id 
                    ? 'bg-card text-primary shadow-soft-xs' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {ws.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-muted-foreground absolute start-3 top-2.5" />
            <input
              type="text"
              placeholder="Search buyer name, phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="ps-9 pe-4 py-2 text-xs rounded-xl border border-input bg-card text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring w-52 shadow-soft-xs"
            />
          </div>
        </div>
      </div>

      {/* Kanban Columns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8 gap-3 overflow-x-auto pb-4">
        {stages.map((stKey) => {
          const config = STAGE_CONFIG[stKey];
          const rawLeads = boardData[stKey] || [];
          const filteredLeads = rawLeads.filter(l => {
            const name = l.buyer_name || l.customerName || '';
            const ph = l.buyer_phone || l.phone || '';
            const matchesSearch = !searchQuery || name.toLowerCase().includes(searchQuery.toLowerCase()) || ph.includes(searchQuery);
            if (!matchesSearch) return false;

            if (workspaceFilter === 'all') return true;
            if (workspaceFilter === 'agent') return l.assigned_agent_id || l.seller_type === 'agent' || !l.builder_id;
            if (workspaceFilter === 'agency') return l.agency_id || l.seller_type === 'agency';
            if (workspaceFilter === 'builder') return l.builder_id || l.project_id;
            if (workspaceFilter === 'builder_team') return l.assigned_staff_id;
            return true;
          });
          const columnTotalValue = filteredLeads.reduce((acc, l) => acc + (l.dealValue || l.deal_value || 0), 0);

          return (
            <div
              key={stKey}
              className="flex flex-col bg-muted/50 rounded-2xl p-2.5 border border-border min-w-[220px]"
            >
              {/* Column Header */}
              <div className="pb-2.5 border-b border-border mb-2.5">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-foreground">
                    {config.label}
                  </span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${config.badge}`}>
                    {filteredLeads.length}
                  </span>
                </div>
                <span className="text-[10px] font-mono font-semibold text-muted-foreground block">
                  Vol: {formatLakhs(columnTotalValue)}
                </span>
              </div>

              {/* Cards List */}
              <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[620px] pe-0.5">
                {filteredLeads.length === 0 ? (
                  <div className="p-4 text-center text-xs text-muted-foreground italic">
                    No leads
                  </div>
                ) : (
                  filteredLeads.map((lead) => {
                    const buyerName = lead.buyer_name || lead.customerName;
                    const buyerPhone = lead.buyer_phone || lead.phone;
                    const propTitle = lead.propertyTitle || (lead.project && lead.project.title) || 'Project Inquiry';
                    const score = lead.ai_intent_score || lead.score || 50;

                    return (
                      <div
                        key={lead.id}
                        className="bg-card rounded-2xl border border-border p-3 shadow-soft-xs hover:shadow-card transition-all duration-200 group relative"
                      >
                        {/* Top Badges Row */}
                        <div className="flex items-center justify-between gap-1 mb-1.5">
                          {getScoreBadge(score, lead.intent_category)}
                          {getSlaBadge(lead.sla_status)}
                        </div>

                        {/* Name & Merged Badge */}
                        <div className="flex items-start justify-between gap-1 mb-1">
                          <h5
                            onClick={() => handleOpenLead(lead)}
                            className="font-bold text-xs text-foreground group-hover:text-primary transition cursor-pointer"
                          >
                            {buyerName}
                          </h5>
                          {lead.merged_inquiries_count && lead.merged_inquiries_count > 1 ? (
                            <span className="text-[9px] bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25 px-1 py-0.2 rounded font-semibold shrink-0">
                              Merged {lead.merged_inquiries_count}x
                            </span>
                          ) : null}
                        </div>

                        {/* Property & Attribution */}
                        <div className="text-[10px] text-muted-foreground mb-2 space-y-0.5">
                          <div className="font-semibold text-foreground truncate" title={propTitle}>
                            {propTitle}
                          </div>
                          <div className="text-muted-foreground text-[9px] capitalize truncate">
                            {lead.source_platform || 'Web'} • {lead.touchpoint ? lead.touchpoint.replace(/_/g, ' ') : 'Inquiry'}
                          </div>
                        </div>

                        {/* Budget & Target Deal Value */}
                        <div className="bg-muted/60 rounded-xl p-1.5 mb-2 flex items-center justify-between text-[10px]">
                          <div>
                            <span className="text-[8px] text-muted-foreground block uppercase">Budget</span>
                            <span className="font-bold text-foreground">
                              {formatLakhs(lead.budgetMin || lead.budget_min)}
                            </span>
                          </div>
                          <div className="text-end">
                            <span className="text-[8px] text-muted-foreground block uppercase">Deal Value</span>
                            <span className="font-extrabold text-primary">
                              {formatLakhs(lead.dealValue || lead.deal_value)}
                            </span>
                          </div>
                        </div>

                        {/* Contact & Last Touch */}
                        <div className="flex items-center justify-between text-[9px] text-muted-foreground pt-1 border-t border-border mb-2">
                          <span className="font-mono">{buyerPhone}</span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5 text-muted-foreground" /> {lead.lastContacted || 'Recent'}
                          </span>
                        </div>

                        {/* Action Bar */}
                        <div className="flex items-center justify-between gap-1 pt-1">
                          <div className="flex items-center gap-1">
                            <a
                              href={`tel:${buyerPhone}`}
                              className="p-1 rounded-lg bg-muted hover:bg-emerald-500/15 text-muted-foreground hover:text-emerald-600 dark:hover:text-emerald-400 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              title="1-Tap Call Buyer"
                            >
                              <Phone className="w-3 h-3" />
                            </a>
                            <a
                              href={`https://wa.me/${buyerPhone.replace(/[^0-9]/g, '')}`}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1 rounded-lg bg-muted hover:bg-emerald-500/15 text-muted-foreground hover:text-emerald-600 dark:hover:text-emerald-400 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              title="Chat on WhatsApp"
                            >
                              <MessageSquare className="w-3 h-3" />
                            </a>
                            <button
                              onClick={() => onScheduleVisit?.(lead)}
                              className="p-1 rounded-lg bg-muted hover:bg-purple-500/15 text-muted-foreground hover:text-purple-600 dark:hover:text-purple-400 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              title="Schedule Site Visit"
                            >
                              <Calendar className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Stage Selector Dropdown */}
                          <select
                            value={stKey}
                            onChange={(e) => handleMoveStage(lead, e.target.value)}
                            className="text-[9px] bg-muted hover:bg-muted/80 border-none rounded px-1.5 py-0.5 font-semibold text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {stages.map(s => (
                              <option key={s} value={s}>{STAGE_CONFIG[s].label}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Slide-Out Lead Detail Drawer */}
      <LeadDetailDrawer
        lead={selectedLead}
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onStageChange={(id, newSt) => handleMoveStage(selectedLead, newSt)}
        onRecordResponse={handleRecordResponseInBoard}
      />
    </div>
  );
}
