import React, { useState, useEffect } from 'react';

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
      const res = await fetch('/api/v1/redevelopment/tenders');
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
      const res = await fetch('/api/v1/redevelopment/tenders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...postFormData, poster_id: userId }),
      });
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
      const res = await fetch(`/api/v1/redevelopment/tenders/${selectedTender.id}/bids`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...bidFormData, builder_id: userId }),
      });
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
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl text-slate-100 my-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏗️</span>
            <h2 className="text-xl font-bold text-white">Society Redevelopment & Land Joint Venture (JD / JV) Desk</h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Confidential redevelopment tenders for old housing societies & landowner revenue-share partnerships.
          </p>
        </div>

        {/* Tab switch */}
        <div className="flex gap-2">
          <button
            onClick={() => { setActiveTab('browse'); setFeedback(''); }}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'browse'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            📋 Open Tenders ({tenders.length})
          </button>
          <button
            onClick={() => { setActiveTab('post'); setFeedback(''); }}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'post'
                ? 'bg-indigo-600 text-white shadow-lg'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            ➕ Post Society Tender
          </button>
        </div>
      </div>

      {feedback && (
        <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs">
          ✓ {feedback}
        </div>
      )}

      {/* Tab: Browse */}
      {activeTab === 'browse' && (
        <div className="mt-6 space-y-4">
          {loading ? (
            <div className="text-center py-12 text-slate-400 text-sm">Loading tenders...</div>
          ) : tenders.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-slate-800 rounded-xl">
              <span className="text-3xl block mb-2">🏢</span>
              <p className="text-sm text-slate-400 font-medium">No active redevelopment tenders at the moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tenders.map((t) => (
                <div key={t.id} className="p-5 bg-slate-800/40 border border-slate-800 rounded-xl hover:border-slate-700 transition-all flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 uppercase">
                          {t.tender_type.replace(/_/g, ' ')}
                        </span>
                        <h4 className="text-base font-bold text-white mt-1.5">{t.society_or_land_name}</h4>
                        <p className="text-xs text-slate-400">{t.locality}, {t.city}</p>
                      </div>
                      <span className="text-xs font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded">
                        {t.plot_area_sqyd} Sq.Yd Plot
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 my-4 text-[11px] bg-slate-900/60 p-3 rounded-lg border border-slate-800 font-sans">
                      <div>
                        <span className="text-slate-500 block">Existing Flats</span>
                        <strong className="text-white">{t.existing_members_count} Units</strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Expected Extra Area</span>
                        <strong className="text-emerald-400">+{t.expected_carpet_increment_pct}% Carpet</strong>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Expected Corpus</span>
                        <strong className="text-indigo-300">₹{(t.expected_corpus_fund_per_member / 100000).toFixed(1)}L / flat</strong>
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 font-mono">Ref: {t.tender_code}</span>
                    <button
                      onClick={() => setSelectedTender(t)}
                      className="px-4 py-1.5 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-semibold text-xs rounded-lg shadow-sm"
                    >
                      Submit Builder Proposal
                    </button>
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
              <label className="block text-slate-400 mb-1">Tender Category *</label>
              <select
                value={postFormData.tender_type}
                onChange={(e) => setPostFormData({ ...postFormData, tender_type: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              >
                <option value="SOCIETY_REDEVELOPMENT">Society Redevelopment (Existing Society)</option>
                <option value="LANDOWNER_JD_JV">Landowner Joint Development / Joint Venture (JD/JV)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Society or Land Project Name *</label>
              <input
                type="text"
                required
                value={postFormData.society_or_land_name}
                onChange={(e) => setPostFormData({ ...postFormData, society_or_land_name: e.target.value })}
                placeholder="e.g. Navrangpura Pragati Co-Op Housing Society"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-400 mb-1">City *</label>
              <input
                type="text"
                required
                value={postFormData.city}
                onChange={(e) => setPostFormData({ ...postFormData, city: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Locality *</label>
              <input
                type="text"
                required
                value={postFormData.locality}
                onChange={(e) => setPostFormData({ ...postFormData, locality: e.target.value })}
                placeholder="e.g. Navrangpura"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Plot Area (Sq.Yards) *</label>
              <input
                type="number"
                required
                value={postFormData.plot_area_sqyd}
                onChange={(e) => setPostFormData({ ...postFormData, plot_area_sqyd: parseFloat(e.target.value) || 0 })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-400 mb-1">Existing Flat Members</label>
              <input
                type="number"
                value={postFormData.existing_members_count}
                onChange={(e) => setPostFormData({ ...postFormData, existing_members_count: parseInt(e.target.value) || 0 })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Expected Extra Carpet Area %</label>
              <input
                type="number"
                value={postFormData.expected_carpet_increment_pct}
                onChange={(e) => setPostFormData({ ...postFormData, expected_carpet_increment_pct: parseFloat(e.target.value) || 0 })}
                placeholder="35"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Expected Corpus Fund / Flat (₹)</label>
              <input
                type="number"
                value={postFormData.expected_corpus_fund_per_member}
                onChange={(e) => setPostFormData({ ...postFormData, expected_corpus_fund_per_member: parseFloat(e.target.value) || 0 })}
                placeholder="500000"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg transition-all"
          >
            Publish Confidential Tender
          </button>
        </form>
      )}

      {/* Bid Modal */}
      {selectedTender && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-2xl shadow-2xl p-6 text-slate-100">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800 mb-4">
              <h4 className="text-base font-bold text-white">
                Submit Sealed Proposal: {selectedTender.society_or_land_name}
              </h4>
              <button onClick={() => setSelectedTender(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleBidSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Builder / Developer Legal Name *</label>
                <input
                  type="text"
                  required
                  value={bidFormData.builder_name}
                  onChange={(e) => setBidFormData({ ...bidFormData, builder_name: e.target.value })}
                  placeholder="e.g. Arvind SmartSpaces Ltd."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Offered Extra Carpet Area % *</label>
                  <input
                    type="number"
                    required
                    value={bidFormData.offered_carpet_increment_pct}
                    onChange={(e) => setBidFormData({ ...bidFormData, offered_carpet_increment_pct: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Offered Corpus / Flat (₹)</label>
                  <input
                    type="number"
                    value={bidFormData.offered_corpus_fund_per_member}
                    onChange={(e) => setBidFormData({ ...bidFormData, offered_corpus_fund_per_member: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Hardship Rent / Month (₹)</label>
                  <input
                    type="number"
                    value={bidFormData.offered_hardship_rent_per_month}
                    onChange={(e) => setBidFormData({ ...bidFormData, offered_hardship_rent_per_month: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Construction Timeline (Months)</label>
                  <input
                    type="number"
                    value={bidFormData.proposed_construction_timeline_months}
                    onChange={(e) => setBidFormData({ ...bidFormData, proposed_construction_timeline_months: parseInt(e.target.value) || 36 })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-3 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-lg transition-all"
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
