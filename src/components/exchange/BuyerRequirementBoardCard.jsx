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
        <div style={{
            background: '#ffffff',
            borderRadius: '16px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 4px 20px -2px rgba(15, 23, 42, 0.05)',
            padding: '24px',
            margin: '20px 0',
            fontFamily: 'Inter, system-ui, sans-serif'
        }}>
            {/* Header & Tabs */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
                <div>
                    <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#0f172a', margin: 0 }}>
                        PropTech Exchange & Reverse-Auction MLS
                    </h2>
                    <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0 0' }}>
                        Anonymous buyer demands, seller reverse pitches, and private 50:50 broker networks
                    </p>
                </div>

                <div style={{ display: 'flex', background: '#f1f5f9', padding: '4px', borderRadius: '10px' }}>
                    <button
                        onClick={() => setActiveTab('requirements')}
                        style={{
                            padding: '8px 16px',
                            borderRadius: '8px',
                            border: 'none',
                            fontSize: '13px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            background: activeTab === 'requirements' ? '#ffffff' : 'transparent',
                            color: activeTab === 'requirements' ? '#0284c7' : '#64748b',
                            boxShadow: activeTab === 'requirements' ? '0 2px 4px rgba(0,0,0,0.06)' : 'none',
                            transition: 'all 0.2s'
                        }}
                    >
                        🎯 Buyer Requirements (Reverse-Auction)
                    </button>
                    <button
                        onClick={() => setActiveTab('mls')}
                        style={{
                            padding: '8px 16px',
                            borderRadius: '8px',
                            border: 'none',
                            fontSize: '13px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            background: activeTab === 'mls' ? '#ffffff' : 'transparent',
                            color: activeTab === 'mls' ? '#059669' : '#64748b',
                            boxShadow: activeTab === 'mls' ? '0 2px 4px rgba(0,0,0,0.06)' : 'none',
                            transition: 'all 0.2s'
                        }}
                    >
                        🤝 B2B Co-Broking MLS (50:50 Split)
                    </button>
                </div>
            </div>

            {/* Content Tab 1: Reverse Auction Requirements */}
            {activeTab === 'requirements' && (
                <div>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>Loading Requirements Board...</div>
                    ) : requirements.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', background: '#f8fafc', borderRadius: '12px' }}>
                            <p style={{ fontSize: '14px', color: '#64748b', margin: 0 }}>No open buyer requirements found. Post your anonymous requirement to receive up to 5 verified seller pitches.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
                            {requirements.map((req) => (
                                <div key={req.id} style={{
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '12px',
                                    padding: '16px',
                                    background: '#ffffff',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'space-between'
                                }}>
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                            <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#0284c7', background: '#e0f2fe', padding: '2px 8px', borderRadius: '4px' }}>
                                                {req.requirement_code}
                                            </span>
                                            <span style={{ fontSize: '11px', color: req.pitches_count >= 5 ? '#ef4444' : '#059669', fontWeight: '600' }}>
                                                🔥 {req.pitches_count} / {req.max_pitches_allowed} Pitches
                                            </span>
                                        </div>

                                        <h4 style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a', margin: '0 0 6px 0' }}>
                                            {req.title}
                                        </h4>

                                        <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '10px' }}>
                                            📍 {req.city} {req.localities?.length ? `• ${req.localities.join(', ')}` : ''}
                                        </div>

                                        <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', fontSize: '12px', marginBottom: '12px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                                <span style={{ color: '#64748b' }}>Budget Range:</span>
                                                <span style={{ fontWeight: '700', color: '#0f172a' }}>₹ {Number(req.max_budget).toLocaleString()} max</span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <span style={{ color: '#64748b' }}>Privacy:</span>
                                                <span style={{ color: '#059669', fontWeight: '600' }}>🔒 100% Anonymous</span>
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => { setSelectedReq(req); setPitchModalOpen(true); }}
                                        disabled={req.pitches_count >= 5}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            borderRadius: '8px',
                                            border: 'none',
                                            background: req.pitches_count >= 5 ? '#94a3b8' : '#0284c7',
                                            color: '#ffffff',
                                            fontSize: '13px',
                                            fontWeight: '600',
                                            cursor: req.pitches_count >= 5 ? 'not-allowed' : 'pointer'
                                        }}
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
                        <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>Loading B2B Co-Broking MLS Exchange...</div>
                    ) : mlsPosts.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', background: '#f8fafc', borderRadius: '12px' }}>
                            <p style={{ fontSize: '14px', color: '#64748b', margin: 0 }}>No active MLS co-broking listings. Verified brokers can publish 50:50 split inventory to partner instantly.</p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
                            {mlsPosts.map((post) => (
                                <div key={post.id} style={{
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '12px',
                                    padding: '16px',
                                    background: '#ffffff',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'space-between'
                                }}>
                                    <div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                            <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#059669', background: '#ecfdf5', padding: '2px 8px', borderRadius: '4px', border: '1px solid #a7f3d0' }}>
                                                🤝 {post.brokerage_split}
                                            </span>
                                            <span style={{ fontSize: '10px', color: '#64748b', fontWeight: '500' }}>
                                                {post.post_code}
                                            </span>
                                        </div>

                                        <h4 style={{ fontSize: '15px', fontWeight: '700', color: '#0f172a', margin: '0 0 4px 0' }}>
                                            {post.title}
                                        </h4>

                                        <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                                            📍 {post.locality}, {post.city}
                                        </div>

                                        <div style={{ background: '#f8fafc', padding: '10px', borderRadius: '8px', fontSize: '12px', marginBottom: '12px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                                <span style={{ color: '#64748b' }}>Price:</span>
                                                <span style={{ fontWeight: 'bold', color: '#0f172a' }}>₹ {Number(post.price).toLocaleString()}</span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                                <span style={{ color: '#64748b' }}>Agent / Broker:</span>
                                                <span style={{ fontWeight: '600', color: '#334155' }}>{post.agent_name}</span>
                                            </div>
                                            {post.rera_number && (
                                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                    <span style={{ color: '#64748b' }}>RERA:</span>
                                                    <span style={{ color: '#0284c7', fontWeight: '600' }}>✓ {post.rera_number}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleConnectMls(post.id)}
                                        style={{
                                            width: '100%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '8px',
                                            padding: '10px',
                                            borderRadius: '8px',
                                            border: 'none',
                                            background: '#25D366',
                                            color: '#ffffff',
                                            fontSize: '13px',
                                            fontWeight: '700',
                                            cursor: 'pointer',
                                            boxShadow: '0 2px 6px rgba(37, 211, 102, 0.25)'
                                        }}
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
