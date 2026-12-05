import React, { useState, useEffect } from 'react';

export default function BuyerRequirementBoardCard() {
    const [activeTab, setActiveTab] = useState('requirements'); // 'requirements' | 'mls'
    const [requirements, setRequirements] = useState([]);
    const [mlsPosts, setMlsPosts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedReq, setSelectedReq] = useState(null);
    const [pitchModalOpen, setPitchModalOpen] = useState(false);
    const [pitchData, setPitchData] = useState({ pitch_price: '', pitch_note: '' });
    const [revealedContacts, setRevealedContacts] = useState({});

    useEffect(() => {
        loadData();
    }, [activeTab]);

    const loadData = () => {
        setLoading(true);
        if (activeTab === 'requirements') {
            fetch('/api/v1/requirements')
                .then((r) => r.json())
                .then((res) => {
                    if (res && res.data && res.data.data) {
                        setRequirements(res.data.data);
                    }
                })
                .catch((e) => console.error(e))
                .finally(() => setLoading(false));
        } else {
            fetch('/api/v1/mls/posts')
                .then((r) => r.json())
                .then((res) => {
                    if (res && res.data && res.data.data) {
                        setMlsPosts(res.data.data);
                    }
                })
                .catch((e) => console.error(e))
                .finally(() => setLoading(false));
        }
    };

    const handleAcceptPitch = (pitchId) => {
        fetch(`/api/v1/pitches/${pitchId}/accept`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ buyer_id: 1 })
        })
            .then((r) => r.json())
            .then((res) => {
                if (res && !res.error && res.data) {
                    setRevealedContacts((prev) => ({
                        ...prev,
                        [pitchId]: res.data
                    }));
                }
            })
            .catch((e) => console.error(e));
    };

    const handleConnectMls = (postId) => {
        fetch(`/api/v1/mls/posts/${postId}/connect`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        })
            .then((r) => r.json())
            .then((res) => {
                if (res && !res.error && res.data?.whatsapp_connect_url) {
                    window.open(res.data.whatsapp_connect_url, '_blank');
                }
            })
            .catch((e) => console.error(e));
    };

    return (
        <div className="bg-card text-card-foreground rounded-2xl border border-border shadow-card p-6 my-5">
            {/* Header & Tabs */}
            <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
                <div className="text-start">
                    <h2 className="text-xl font-extrabold text-foreground">
                        PropTech Exchange &amp; Reverse-Auction MLS
                    </h2>
                    <p className="text-[13px] text-muted-foreground mt-1">
                        Anonymous buyer demands, seller reverse pitches, and private 50:50 broker networks
                    </p>
                </div>

                <div className="flex flex-wrap bg-muted p-1 rounded-xl gap-1">
                    <button
                        type="button"
                        onClick={() => setActiveTab('requirements')}
                        className={`px-4 py-2 rounded-xl text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            activeTab === 'requirements'
                                ? 'bg-card text-primary shadow-soft-xs'
                                : 'bg-transparent text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        🎯 Buyer Requirements (Reverse-Auction)
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('mls')}
                        className={`px-4 py-2 rounded-xl text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            activeTab === 'mls'
                                ? 'bg-card text-success shadow-soft-xs'
                                : 'bg-transparent text-muted-foreground hover:text-foreground'
                        }`}
                    >
                        🤝 B2B Co-Broking MLS (50:50 Split)
                    </button>
                </div>
            </div>

            {/* Content Tab 1: Reverse Auction Requirements */}
            {activeTab === 'requirements' && (
                <div>
                    {loading ? (
                        <div className="text-center py-10 text-muted-foreground text-sm">Loading Requirements Board...</div>
                    ) : requirements.length === 0 ? (
                        <div className="text-center py-10 bg-muted/50 border border-border rounded-xl px-4">
                            <p className="text-sm text-muted-foreground">No open buyer requirements found. Post your anonymous requirement to receive up to 5 verified seller pitches.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {requirements.map((req) => (
                                <div key={req.id} className="border border-border rounded-2xl p-4 bg-card shadow-card flex flex-col justify-between text-start">
                                    <div>
                                        <div className="flex justify-between items-center mb-2 gap-2">
                                            <span className="text-[11px] font-bold text-info bg-info-soft px-2 py-0.5 rounded-lg border border-info/20">
                                                {req.requirement_code}
                                            </span>
                                            <span className={`text-[11px] font-semibold ${req.pitches_count >= 5 ? 'text-destructive' : 'text-success'}`}>
                                                🔥 {req.pitches_count} / {req.max_pitches_allowed} Pitches
                                            </span>
                                        </div>

                                        <h4 className="text-[15px] font-bold text-foreground mb-1.5">
                                            {req.title}
                                        </h4>

                                        <div className="text-xs text-muted-foreground mb-2.5">
                                            📍 {req.city} {req.localities?.length ? `• ${req.localities.join(', ')}` : ''}
                                        </div>

                                        <div className="bg-muted/50 border border-border p-2.5 rounded-xl text-xs mb-3 space-y-1">
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">Budget Range:</span>
                                                <span className="font-bold text-foreground">₹ {Number(req.max_budget).toLocaleString()} max</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">Privacy:</span>
                                                <span className="text-success font-semibold">🔒 100% Anonymous</span>
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => { setSelectedReq(req); setPitchModalOpen(true); }}
                                        disabled={req.pitches_count >= 5}
                                        className={`w-full py-2.5 px-3 rounded-xl text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                            req.pitches_count >= 5
                                                ? 'bg-muted text-muted-foreground cursor-not-allowed'
                                                : 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-soft-xs cursor-pointer'
                                        }`}
                                    >
                                        {req.pitches_count >= 5 ? 'Pitches Closed (Max 5 Reached)' : '🎯 Pitch Matching Property'}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Content Tab 2: B2B Agent Co-Broking MLS */}
            {activeTab === 'mls' && (
                <div>
                    {loading ? (
                        <div className="text-center py-10 text-muted-foreground text-sm">Loading B2B Co-Broking MLS Exchange...</div>
                    ) : mlsPosts.length === 0 ? (
                        <div className="text-center py-10 bg-muted/50 border border-border rounded-xl px-4">
                            <p className="text-sm text-muted-foreground">No active MLS co-broking listings. Verified brokers can publish 50:50 split inventory to partner instantly.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {mlsPosts.map((post) => (
                                <div key={post.id} className="border border-border rounded-2xl p-4 bg-card shadow-card flex flex-col justify-between text-start">
                                    <div>
                                        <div className="flex justify-between items-center mb-2 gap-2">
                                            <span className="text-[11px] font-bold text-success bg-success-soft px-2 py-0.5 rounded-lg border border-success/20">
                                                🤝 {post.brokerage_split}
                                            </span>
                                            <span className="text-[10px] text-muted-foreground font-medium">
                                                {post.post_code}
                                            </span>
                                        </div>

                                        <h4 className="text-[15px] font-bold text-foreground mb-1">
                                            {post.title}
                                        </h4>

                                        <div className="text-xs text-muted-foreground mb-2">
                                            📍 {post.locality}, {post.city}
                                        </div>

                                        <div className="bg-muted/50 border border-border p-2.5 rounded-xl text-xs mb-3 space-y-1">
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">Price:</span>
                                                <span className="font-bold text-foreground">₹ {Number(post.price).toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-muted-foreground">Agent / Broker:</span>
                                                <span className="font-semibold text-foreground">{post.agent_name}</span>
                                            </div>
                                            {post.rera_number && (
                                                <div className="flex justify-between">
                                                    <span className="text-muted-foreground">RERA:</span>
                                                    <span className="text-info font-semibold">✓ {post.rera_number}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleConnectMls(post.id)}
                                        className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-success text-success-foreground hover:bg-success/90 text-[13px] font-bold cursor-pointer shadow-soft-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        <span>💬</span>
                                        <span>1-Tap WhatsApp Co-Broke Connect</span>
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
