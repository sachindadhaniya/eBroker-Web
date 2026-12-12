import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getApiBaseUrl } from '@/utils/apiBase';

export default function SocietyRedevelopmentDesk({ userId = 1, isBuilder = false }) {
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('browse'); // browse, post
  const [selectedTender, setSelectedTender] = useState(null);

  const [postFormData, setPostFormData] = useState({
    tender_type: 'SOCIETY_REDEVELOPMENT',
    society_or_land_name: '',
    city: 'Ahmedabad',
    locality: '',
    plot_area_sqyd: 1200,
    existing_members_count: 24,
    existing_carpet_per_member_sqft: 750,
    expected_carpet_increment_pct: 35,
    expected_corpus_fund_per_member: 500000,
    expected_hardship_rent_per_month: 20000,
  });

  const [bidFormData, setBidFormData] = useState({
    builder_name: '',
    builder_rera_registration_no: '',
    offered_carpet_increment_pct: 40,
    offered_corpus_fund_per_member: 600000,
    offered_hardship_rent_per_month: 22000,
    proposed_construction_timeline_months: 30,
    track_record_summary: '',
  });

  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    loadTenders();
  }, []);

  const loadTenders = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${getApiBaseUrl()}/v1/redevelopment/tenders`);
      if (!res.ok || !(res.headers.get('content-type') || '').includes('application/json')) {
        return;
      }
      const json = await res.json();
      if (!json.error) {
        setTenders(json.data.tenders || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handlePostTender = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${getApiBaseUrl()}/v1/redevelopment/tenders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...postFormData, poster_id: userId }),
      });
      if (!res.ok || !(res.headers.get('content-type') || '').includes('application/json')) {
        return;
      }
      const json = await res.json();
      if (!json.error) {
        setFeedback('Redevelopment tender published! Verified builders will submit sealed proposals.');
        setActiveTab('browse');
        loadTenders();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleBidSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${getApiBaseUrl()}/v1/redevelopment/tenders/${selectedTender.id}/bids`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...bidFormData, builder_id: userId }),
      });
      if (!res.ok || !(res.headers.get('content-type') || '').includes('application/json')) {
        return;
      }
      const json = await res.json();
      if (!json.error) {
        setFeedback('Sealed proposal submitted to society committee!');
        setSelectedTender(null);
        loadTenders();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 shadow-card text-card-foreground my-8 text-start">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-border">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏗️</span>
            <h2 className="text-xl font-bold text-foreground">Society Redevelopment &amp; Land Joint Venture (JD / JV) Desk</h2>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Confidential redevelopment tenders for old housing societies &amp; landowner revenue-share partnerships.
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => { setActiveTab('browse'); setFeedback(''); }}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              activeTab === 'browse'
                ? 'bg-primary text-primary-foreground shadow-soft-xs'
                : 'bg-muted text-muted-foreground hover:text-foreground'
            }`}
          >
            📋 Open Tenders ({tenders.length})
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('post'); setFeedback(''); }}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              activeTab === 'post'
                ? 'bg-primary text-primary-foreground shadow-soft-xs'
                : 'bg-muted text-muted-foreground hover:text-foreground'
            }`}
          >
            ➕ Post Society Tender
          </button>
        </div>
      </div>

      {feedback && (
        <div className="mt-4 p-3 bg-success-soft border border-success/25 rounded-xl text-success text-xs">
          ✓ {feedback}
        </div>
      )}

      {/* Tab: Browse */}
      {activeTab === 'browse' && (
        <div className="mt-6 space-y-4">
          {loading ? (
            <div className="text-center py-12 text-muted-foreground text-sm">Loading tenders...</div>
          ) : tenders.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-border rounded-xl">
              <span className="text-3xl block mb-2">🏢</span>
              <p className="text-sm text-muted-foreground font-medium">No active redevelopment tenders at the moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tenders.map((t) => (
                <div key={t.id} className="p-5 bg-muted/40 border border-border rounded-2xl hover:border-primary/40 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 uppercase">
                          {t.tender_type.replace(/_/g, ' ')}
                        </span>
                        <h4 className="text-base font-bold text-foreground mt-1.5">{t.society_or_land_name}</h4>
                        <p className="text-xs text-muted-foreground">{t.locality}, {t.city}</p>
                      </div>
                      <span className="text-xs font-mono text-success font-bold bg-success-soft px-2 py-0.5 rounded-lg border border-success/20">
                        {t.plot_area_sqyd} Sq.Yd Plot
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 my-4 text-[11px] bg-card p-3 rounded-xl border border-border font-sans">
                      <div>
                        <span className="text-muted-foreground block">Existing Flats</span>
                        <strong className="text-foreground">{t.existing_members_count} Units</strong>
                      </div>
                      <div>
                        <span className="text-muted-foreground block">Expected Extra Area</span>
                        <strong className="text-success">+{t.expected_carpet_increment_pct}% Carpet</strong>
                      </div>
                      <div>
                        <span className="text-muted-foreground block">Expected Corpus</span>
                        <strong className="text-primary">₹{(t.expected_corpus_fund_per_member / 100000).toFixed(1)}L / flat</strong>
                      </div>
                    </div>

                    {Array.isArray(t.bids) && t.bids.length > 0 && (() => {
                      const bestCarpet = Math.max(...t.bids.map((b) => Number(b.offered_carpet_increment_pct || 0)));
                      const bestCorpus = Math.max(...t.bids.map((b) => Number(b.offered_corpus_fund_per_member || 0)));
                      const bestRent = Math.max(...t.bids.map((b) => Number(b.offered_hardship_rent_per_month || 0)));
                      return (
                        <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] space-y-1">
                          <span className="font-bold text-emerald-800 block">
                            Bid Comparison Highlights ({t.bids.length} Proposals)
                          </span>
                          <div className="flex flex-wrap gap-3 text-emerald-700 font-semibold">
                            <span>Best Carpet: +{bestCarpet}%</span>
                            <span>Best Corpus: ₹{(bestCorpus / 100000).toFixed(1)}L</span>
                            <span>Best Rent: ₹{bestRent.toLocaleString('en-IN')}/mo</span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  <div className="pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] text-muted-foreground font-mono">Ref: {t.tender_code}</span>
                    <div className="flex items-center gap-2">
                      <Link
                        href="/tax-tds"
                        className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs border border-slate-200 transition"
                      >
                        FSI Calculator
                      </Link>
                      <button
                        type="button"
                        onClick={() => setSelectedTender(t)}
                        className="px-4 py-1.5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs rounded-xl shadow-soft-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Submit Builder Proposal
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Post Tender */}
      {activeTab === 'post' && (
        <form onSubmit={handlePostTender} className="mt-6 space-y-4 max-w-2xl text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-muted-foreground mb-1">Tender Category *</label>
              <select
                value={postFormData.tender_type}
                onChange={(e) => setPostFormData({ ...postFormData, tender_type: e.target.value })}
                className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="SOCIETY_REDEVELOPMENT">Society Redevelopment (Existing Society)</option>
                <option value="LANDOWNER_JD_JV">Landowner Joint Development / Joint Venture (JD/JV)</option>
              </select>
            </div>

            <div>
              <label className="block text-muted-foreground mb-1">Society or Land Project Name *</label>
              <input
                type="text"
                required
                value={postFormData.society_or_land_name}
                onChange={(e) => setPostFormData({ ...postFormData, society_or_land_name: e.target.value })}
                placeholder="e.g. Navrangpura Pragati Co-Op Housing Society"
                className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-muted-foreground mb-1">City *</label>
              <input
                type="text"
                required
                value={postFormData.city}
                onChange={(e) => setPostFormData({ ...postFormData, city: e.target.value })}
                className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div>
              <label className="block text-muted-foreground mb-1">Locality *</label>
              <input
                type="text"
                required
                value={postFormData.locality}
                onChange={(e) => setPostFormData({ ...postFormData, locality: e.target.value })}
                placeholder="e.g. Navrangpura"
                className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div>
              <label className="block text-muted-foreground mb-1">Plot Area (Sq.Yards) *</label>
              <input
                type="number"
                required
                value={postFormData.plot_area_sqyd}
                onChange={(e) => setPostFormData({ ...postFormData, plot_area_sqyd: parseFloat(e.target.value) || 0 })}
                className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-muted-foreground mb-1">Existing Flat Members</label>
              <input
                type="number"
                value={postFormData.existing_members_count}
                onChange={(e) => setPostFormData({ ...postFormData, existing_members_count: parseInt(e.target.value) || 0 })}
                className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div>
              <label className="block text-muted-foreground mb-1">Expected Extra Carpet Area %</label>
              <input
                type="number"
                value={postFormData.expected_carpet_increment_pct}
                onChange={(e) => setPostFormData({ ...postFormData, expected_carpet_increment_pct: parseFloat(e.target.value) || 0 })}
                placeholder="35"
                className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            <div>
              <label className="block text-muted-foreground mb-1">Expected Corpus Fund / Flat (₹)</label>
              <input
                type="number"
                value={postFormData.expected_corpus_fund_per_member}
                onChange={(e) => setPostFormData({ ...postFormData, expected_corpus_fund_per_member: parseFloat(e.target.value) || 0 })}
                placeholder="500000"
                className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 bg-success hover:bg-success/90 text-success-foreground font-bold rounded-xl shadow-soft-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Publish Confidential Tender
          </button>
        </form>
      )}

      {/* Bid Modal */}
      {selectedTender && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-card border border-border w-full max-w-lg rounded-2xl shadow-card p-6 text-card-foreground text-start">
            <div className="flex justify-between items-center pb-3 border-b border-border mb-4">
              <h4 className="text-base font-bold text-foreground">
                Submit Sealed Proposal: {selectedTender.society_or_land_name}
              </h4>
              <button
                type="button"
                onClick={() => setSelectedTender(null)}
                aria-label="Close"
                className="text-muted-foreground hover:text-foreground p-1 rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleBidSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-muted-foreground mb-1">Builder / Developer Legal Name *</label>
                <input
                  type="text"
                  required
                  value={bidFormData.builder_name}
                  onChange={(e) => setBidFormData({ ...bidFormData, builder_name: e.target.value })}
                  placeholder="e.g. Arvind SmartSpaces Ltd."
                  className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-muted-foreground mb-1">Offered Extra Carpet Area % *</label>
                  <input
                    type="number"
                    required
                    value={bidFormData.offered_carpet_increment_pct}
                    onChange={(e) => setBidFormData({ ...bidFormData, offered_carpet_increment_pct: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <div>
                  <label className="block text-muted-foreground mb-1">Offered Corpus / Flat (₹)</label>
                  <input
                    type="number"
                    value={bidFormData.offered_corpus_fund_per_member}
                    onChange={(e) => setBidFormData({ ...bidFormData, offered_corpus_fund_per_member: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-muted-foreground mb-1">Hardship Rent / Month (₹)</label>
                  <input
                    type="number"
                    value={bidFormData.offered_hardship_rent_per_month}
                    onChange={(e) => setBidFormData({ ...bidFormData, offered_hardship_rent_per_month: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <div>
                  <label className="block text-muted-foreground mb-1">Construction Timeline (Months)</label>
                  <input
                    type="number"
                    value={bidFormData.proposed_construction_timeline_months}
                    onChange={(e) => setBidFormData({ ...bidFormData, proposed_construction_timeline_months: parseInt(e.target.value) || 36 })}
                    className="w-full bg-background border border-input rounded-xl px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-3 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl shadow-soft-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Submit Sealed Proposal
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
