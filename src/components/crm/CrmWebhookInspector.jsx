import React, { useState, useEffect } from 'react';

/**
 * CrmWebhookInspector — Delivery Inspector & Outbound Webhook Manager for Builders
 * Domain D09 (Sell.Do, LeadSquared, Zoho CRM, Custom HTTP Webhooks with HMAC signing)
 */
export default function CrmWebhookInspector({ builderId = 1 }) {
    const [webhooks, setWebhooks] = useState([]);
    const [selectedWebhook, setSelectedWebhook] = useState(null);
    const [deliveries, setDeliveries] = useState([]);
    const [metrics, setMetrics] = useState({ total: 0, delivered: 0, retrying: 0, failed: 0 });
    const [loading, setLoading] = useState(false);
    const [testingWebhookId, setTestingWebhookId] = useState(null);
    const [testResult, setTestResult] = useState(null);
    const [inspectPayload, setInspectPayload] = useState(null);
    const [retryingDeliveryId, setRetryingDeliveryId] = useState(null);

    // Form state for creating a new webhook
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [formData, setFormData] = useState({
        crm_type: 'SELL_DO',
        webhook_url: '',
        api_key: '',
        events: ['lead.created', 'lead.stage_changed', 'lead.contact_unlocked'],
        is_active: true,
        retry_limit: 5,
    });

    const CRM_OPTIONS = [
        { value: 'SELL_DO', label: 'Sell.Do Real Estate CRM', badgeColor: '#3B82F6', description: 'Native schema for Sell.Do lead capture' },
        { value: 'LEADSQUARED', label: 'LeadSquared Sales Execution', badgeColor: '#10B981', description: 'Attribute array format for LeadSquared' },
        { value: 'ZOHO', label: 'Zoho CRM Leads Module', badgeColor: '#F59E0B', description: 'Zoho v2 REST API leads schema' },
        { value: 'CUSTOM', label: 'Custom HTTP Webhook (HMAC)', badgeColor: '#8B5CF6', description: 'JSON envelope with SHA-256 HMAC signature' },
    ];

    useEffect(() => {
        loadWebhooks();
    }, [builderId]);

    const loadWebhooks = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/v1/builder/webhooks?builder_id=${builderId}`);
            const json = await res.json();
            if (!json.error && Array.isArray(json.data)) {
                setWebhooks(json.data);
                if (json.data.length > 0 && !selectedWebhook) {
                    selectWebhook(json.data[0]);
                }
            }
        } catch (e) {
            console.error('Failed to load webhooks:', e);
        } finally {
            setLoading(false);
        }
    };

    const selectWebhook = async (webhook) => {
        setSelectedWebhook(webhook);
        loadDeliveries(webhook.id);
    };

    const loadDeliveries = async (webhookId) => {
        try {
            const res = await fetch(`/api/v1/builder/webhooks/${webhookId}/deliveries`);
            const json = await res.json();
            if (!json.error) {
                setDeliveries(json.deliveries?.data || []);
                setMetrics(json.metrics || { total: 0, delivered: 0, retrying: 0, failed: 0 });
            }
        } catch (e) {
            console.error('Failed to load deliveries:', e);
        }
    };

    const handleCreateWebhook = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/v1/builder/webhooks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, builder_id: builderId }),
            });
            const json = await res.json();
            if (!json.error) {
                setShowCreateModal(false);
                setFormData({
                    crm_type: 'SELL_DO',
                    webhook_url: '',
                    api_key: '',
                    events: ['lead.created', 'lead.stage_changed', 'lead.contact_unlocked'],
                    is_active: true,
                    retry_limit: 5,
                });
                await loadWebhooks();
                if (json.data) {
                    selectWebhook(json.data);
                }
            } else {
                alert(json.message || 'Error creating webhook');
            }
        } catch (e) {
            alert('Failed to create webhook: ' + e.message);
        }
    };

    const handleSendTestPing = async (webhookId) => {
        setTestingWebhookId(webhookId);
        setTestResult(null);
        try {
            const res = await fetch(`/api/v1/builder/webhooks/${webhookId}/test`, { method: 'POST' });
            const json = await res.json();
            setTestResult(json);
            if (selectedWebhook?.id === webhookId) {
                loadDeliveries(webhookId);
            }
        } catch (e) {
            setTestResult({ error: true, message: 'Ping failed: ' + e.message });
        } finally {
            setTestingWebhookId(null);
        }
    };

    const handleRetryDelivery = async (deliveryId) => {
        setRetryingDeliveryId(deliveryId);
        try {
            const res = await fetch(`/api/v1/builder/webhooks/deliveries/${deliveryId}/retry`, { method: 'POST' });
            const json = await res.json();
            if (selectedWebhook) {
                await loadDeliveries(selectedWebhook.id);
            }
            alert(json.message);
        } catch (e) {
            alert('Retry failed: ' + e.message);
        } finally {
            setRetryingDeliveryId(null);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'DELIVERED':
                return <span style={{ padding: '3px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700, backgroundColor: '#D1FAE5', color: '#065F46' }}>✓ DELIVERED</span>;
            case 'RETRYING':
                return <span style={{ padding: '3px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700, backgroundColor: '#FEF3C7', color: '#92400E' }}>↻ RETRYING</span>;
            case 'FAILED':
                return <span style={{ padding: '3px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700, backgroundColor: '#FEE2E2', color: '#991B1B' }}>✕ FAILED</span>;
            default:
                return <span style={{ padding: '3px 8px', borderRadius: 12, fontSize: 11, fontWeight: 700, backgroundColor: '#F3F4F6', color: '#4B5563' }}>⏳ PENDING</span>;
        }
    };

    return (
        <div style={{ fontFamily: 'Inter, system-ui, sans-serif', maxWidth: 1200, margin: '0 auto', padding: '24px 16px', color: '#1F2937' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, borderBottom: '1px solid #E5E7EB', paddingBottom: 16 }}>
                <div>
                    <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, color: '#111827' }}>
                        🔌 Enterprise Outbound CRM Webhook Hub
                    </h1>
                    <p style={{ margin: '4px 0 0', fontSize: 14, color: '#6B7280' }}>
                        Real-time lead push to external builder CRMs (Sell.Do, LeadSquared, Zoho CRM) with HMAC-SHA256 signing & 5-retry exponential backoff.
                    </p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    style={{
                        backgroundColor: '#2563EB',
                        color: '#FFF',
                        border: 'none',
                        padding: '10px 18px',
                        borderRadius: 8,
                        fontWeight: 600,
                        cursor: 'pointer',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                    }}
                >
                    + Add CRM Webhook
                </button>
            </div>

            {/* Main Content Layout */}
            <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 24 }}>
                {/* Left Sidebar: Webhook Endpoints List */}
                <div>
                    <h3 style={{ fontSize: 14, fontWeight: 700, textTransform: 'uppercase', color: '#6B7280', margin: '0 0 12px' }}>
                        Configured Webhooks ({webhooks.length})
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {webhooks.map((wh) => {
                            const isSelected = selectedWebhook?.id === wh.id;
                            return (
                                <div
                                    key={wh.id}
                                    onClick={() => selectWebhook(wh)}
                                    style={{
                                        padding: 14,
                                        borderRadius: 8,
                                        border: isSelected ? '2px solid #2563EB' : '1px solid #E5E7EB',
                                        backgroundColor: isSelected ? '#EFF6FF' : '#FFF',
                                        cursor: 'pointer',
                                        transition: 'all 0.15s ease',
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                                        <span style={{ fontSize: 12, fontWeight: 800, color: '#1E40AF', backgroundColor: '#DBEAFE', padding: '2px 6px', borderRadius: 4 }}>
                                            {wh.crm_type}
                                        </span>
                                        <span style={{ fontSize: 11, fontWeight: 600, color: wh.is_active ? '#059669' : '#9CA3AF' }}>
                                            {wh.is_active ? '● Active' : '○ Inactive'}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: 13, fontWeight: 600, color: '#111827', wordBreak: 'break-all' }}>
                                        {wh.webhook_url}
                                    </div>
                                    <div style={{ fontSize: 11, color: '#6B7280', marginTop: 6, display: 'flex', justifyContent: 'space-between' }}>
                                        <span>Retries: {wh.retry_limit ?? 5}</span>
                                        <span>Status: {wh.last_status ?? 'Idle'}</span>
                                    </div>
                                </div>
                            );
                        })}

                        {webhooks.length === 0 && !loading && (
                            <div style={{ padding: 24, textAlign: 'center', border: '1px dashed #D1D5DB', borderRadius: 8, color: '#6B7280', fontSize: 13 }}>
                                No webhooks configured. Add your first CRM endpoint to begin syncing leads.
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Pane: Selected Webhook Details & Delivery Inspector */}
                {selectedWebhook ? (
                    <div>
                        {/* Selected Webhook Summary Card */}
                        <div style={{ backgroundColor: '#FFF', border: '1px solid #E5E7EB', borderRadius: 10, padding: 18, marginBottom: 20 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>
                                            {selectedWebhook.crm_type} Destination
                                        </h2>
                                        <span style={{ fontSize: 12, padding: '2px 8px', borderRadius: 4, backgroundColor: '#E0E7FF', color: '#4338CA', fontWeight: 600 }}>
                                            Max 5 Retries
                                        </span>
                                    </div>
                                    <p style={{ margin: '4px 0 10px', fontSize: 13, color: '#4B5563', wordBreak: 'break-all' }}>
                                        <strong>Endpoint:</strong> {selectedWebhook.webhook_url}
                                    </p>
                                    <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#6B7280' }}>
                                        <div>
                                            <strong>HMAC Secret:</strong> <code style={{ backgroundColor: '#F3F4F6', padding: '2px 6px', borderRadius: 4 }}>{selectedWebhook.secret_key ? `${selectedWebhook.secret_key.substring(0, 14)}...` : 'whsec_••••'}</code>
                                        </div>
                                        <div>
                                            <strong>Events:</strong> {(selectedWebhook.events || ['lead.created']).join(', ')}
                                        </div>
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: 8 }}>
                                    <button
                                        onClick={() => handleSendTestPing(selectedWebhook.id)}
                                        disabled={testingWebhookId === selectedWebhook.id}
                                        style={{
                                            backgroundColor: '#4B5563',
                                            color: '#FFF',
                                            border: 'none',
                                            padding: '8px 14px',
                                            borderRadius: 6,
                                            fontSize: 12,
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        {testingWebhookId === selectedWebhook.id ? 'Sending Ping...' : '⚡ Test Connection'}
                                    </button>
                                </div>
                            </div>

                            {/* Test Result Toast */}
                            {testResult && (
                                <div style={{ marginTop: 12, padding: 10, borderRadius: 6, fontSize: 12, backgroundColor: testResult.error ? '#FEE2E2' : '#D1FAE5', color: testResult.error ? '#991B1B' : '#065F46' }}>
                                    {testResult.message}
                                </div>
                            )}
                        </div>

                        {/* Delivery Metrics Bar */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
                            <div style={{ backgroundColor: '#F9FAFB', border: '1px solid #E5E7EB', borderRadius: 8, padding: 12, textAlign: 'center' }}>
                                <div style={{ fontSize: 20, fontWeight: 800, color: '#111827' }}>{metrics.total}</div>
                                <div style={{ fontSize: 11, color: '#6B7280', textTransform: 'uppercase' }}>Total Attempts</div>
                            </div>
                            <div style={{ backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: 8, padding: 12, textAlign: 'center' }}>
                                <div style={{ fontSize: 20, fontWeight: 800, color: '#059669' }}>{metrics.delivered}</div>
                                <div style={{ fontSize: 11, color: '#047857', textTransform: 'uppercase' }}>Delivered (2xx)</div>
                            </div>
                            <div style={{ backgroundColor: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 8, padding: 12, textAlign: 'center' }}>
                                <div style={{ fontSize: 20, fontWeight: 800, color: '#D97706' }}>{metrics.retrying}</div>
                                <div style={{ fontSize: 11, color: '#B45309', textTransform: 'uppercase' }}>Retrying (Backoff)</div>
                            </div>
                            <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: 8, padding: 12, textAlign: 'center' }}>
                                <div style={{ fontSize: 20, fontWeight: 800, color: '#DC2626' }}>{metrics.failed}</div>
                                <div style={{ fontSize: 11, color: '#B91C1C', textTransform: 'uppercase' }}>Failed / Dead</div>
                            </div>
                        </div>

                        {/* Real-Time Delivery Inspector Table */}
                        <div style={{ backgroundColor: '#FFF', border: '1px solid #E5E7EB', borderRadius: 10, overflow: 'hidden' }}>
                            <div style={{ padding: '14px 18px', borderBottom: '1px solid #E5E7EB', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h3 style={{ fontSize: 15, fontWeight: 700, margin: 0 }}>
                                    🔍 Real-Time Delivery Inspector
                                </h3>
                                <button
                                    onClick={() => loadDeliveries(selectedWebhook.id)}
                                    style={{ background: 'none', border: 'none', color: '#2563EB', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}
                                >
                                    ↻ Refresh Logs
                                </button>
                            </div>

                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, textAlign: 'left' }}>
                                    <thead>
                                        <tr style={{ backgroundColor: '#F9FAFB', borderBottom: '1px solid #E5E7EB', color: '#6B7280', fontSize: 11, textTransform: 'uppercase' }}>
                                            <th style={{ padding: '10px 14px' }}>Status</th>
                                            <th style={{ padding: '10px 14px' }}>HTTP Code</th>
                                            <th style={{ padding: '10px 14px' }}>Event</th>
                                            <th style={{ padding: '10px 14px' }}>Attempt</th>
                                            <th style={{ padding: '10px 14px' }}>Latency</th>
                                            <th style={{ padding: '10px 14px' }}>Timestamp</th>
                                            <th style={{ padding: '10px 14px', textAlign: 'right' }}>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {deliveries.map((del) => (
                                            <tr key={del.id} style={{ borderBottom: '1px solid #F3F4F6' }}>
                                                <td style={{ padding: '12px 14px' }}>{getStatusBadge(del.status)}</td>
                                                <td style={{ padding: '12px 14px', fontFamily: 'monospace', fontWeight: 600 }}>
                                                    {del.response_status ? `${del.response_status}` : '—'}
                                                </td>
                                                <td style={{ padding: '12px 14px' }}>
                                                    <span style={{ backgroundColor: '#F3F4F6', padding: '2px 6px', borderRadius: 4, fontSize: 11 }}>
                                                        {del.event}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '12px 14px' }}>{del.attempt} / 5</td>
                                                <td style={{ padding: '12px 14px' }}>{del.duration_ms ? `${del.duration_ms}ms` : '—'}</td>
                                                <td style={{ padding: '12px 14px', color: '#6B7280', fontSize: 12 }}>
                                                    {new Date(del.created_at).toLocaleTimeString()}
                                                </td>
                                                <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                                                    <button
                                                        onClick={() => setInspectPayload(del)}
                                                        style={{ background: 'none', border: '1px solid #D1D5DB', borderRadius: 4, padding: '4px 8px', fontSize: 11, cursor: 'pointer', marginRight: 6 }}
                                                    >
                                                        Payload
                                                    </button>
                                                    {del.status !== 'DELIVERED' && (
                                                        <button
                                                            onClick={() => handleRetryDelivery(del.id)}
                                                            disabled={retryingDeliveryId === del.id}
                                                            style={{ backgroundColor: '#F59E0B', color: '#FFF', border: 'none', borderRadius: 4, padding: '4px 8px', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}
                                                        >
                                                            {retryingDeliveryId === del.id ? '...' : '↻ Retry'}
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}

                                        {deliveries.length === 0 && (
                                            <tr>
                                                <td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#9CA3AF' }}>
                                                    No webhook delivery logs recorded yet. Send a test ping or generate a new lead to inspect deliveries.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div style={{ backgroundColor: '#F9FAFB', border: '1px dashed #D1D5DB', borderRadius: 10, padding: 48, textAlign: 'center', color: '#6B7280' }}>
                        Select or configure a CRM webhook from the left pane to view deliveries and metrics.
                    </div>
                )}
            </div>

            {/* Modal: Create Webhook */}
            {showCreateModal && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 }}>
                    <div style={{ backgroundColor: '#FFF', borderRadius: 12, padding: 24, maxWidth: 520, width: '100%', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                            <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Connect Builder CRM</h3>
                            <button onClick={() => setShowCreateModal(false)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#9CA3AF' }}>✕</button>
                        </div>

                        <form onSubmit={handleCreateWebhook}>
                            <div style={{ marginBottom: 14 }}>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>CRM Platform</label>
                                <select
                                    value={formData.crm_type}
                                    onChange={(e) => setFormData({ ...formData, crm_type: e.target.value })}
                                    style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #D1D5DB' }}
                                >
                                    {CRM_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div style={{ marginBottom: 14 }}>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Webhook Ingestion URL *</label>
                                <input
                                    type="url"
                                    required
                                    placeholder="https://api.sell.do/api/leads or https://api-in.leadsquared.com/..."
                                    value={formData.webhook_url}
                                    onChange={(e) => setFormData({ ...formData, webhook_url: e.target.value })}
                                    style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #D1D5DB' }}
                                />
                            </div>

                            <div style={{ marginBottom: 14 }}>
                                <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>API Key / Auth Token (Optional)</label>
                                <input
                                    type="text"
                                    placeholder="Sell.Do API Key / LeadSquared AccessKey / Bearer Token"
                                    value={formData.api_key}
                                    onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                                    style={{ width: '100%', padding: '8px 10px', borderRadius: 6, border: '1px solid #D1D5DB' }}
                                />
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    style={{ padding: '8px 14px', borderRadius: 6, border: '1px solid #D1D5DB', backgroundColor: '#FFF', cursor: 'pointer' }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    style={{ padding: '8px 18px', borderRadius: 6, border: 'none', backgroundColor: '#2563EB', color: '#FFF', fontWeight: 600, cursor: 'pointer' }}
                                >
                                    Save & Connect
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal: Inspect Payload */}
            {inspectPayload && (
                <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 }}>
                    <div style={{ backgroundColor: '#FFF', borderRadius: 12, padding: 24, maxWidth: 650, width: '100%', maxHeight: '85vh', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                                Delivery #{inspectPayload.id} Payload & Headers
                            </h3>
                            <button onClick={() => setInspectPayload(null)} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer' }}>✕</button>
                        </div>

                        <div style={{ marginBottom: 14 }}>
                            <h4 style={{ fontSize: 12, textTransform: 'uppercase', color: '#6B7280', margin: '0 0 6px' }}>Request Headers (with HMAC)</h4>
                            <pre style={{ backgroundColor: '#1E293B', color: '#E2E8F0', padding: 12, borderRadius: 6, fontSize: 11, overflowX: 'auto' }}>
                                {JSON.stringify(inspectPayload.request_headers, null, 2)}
                            </pre>
                        </div>

                        <div style={{ marginBottom: 14 }}>
                            <h4 style={{ fontSize: 12, textTransform: 'uppercase', color: '#6B7280', margin: '0 0 6px' }}>Request Body (Formatted for {inspectPayload.crm_type})</h4>
                            <pre style={{ backgroundColor: '#1E293B', color: '#E2E8F0', padding: 12, borderRadius: 6, fontSize: 11, overflowX: 'auto' }}>
                                {inspectPayload.request_payload}
                            </pre>
                        </div>

                        {inspectPayload.response_body && (
                            <div>
                                <h4 style={{ fontSize: 12, textTransform: 'uppercase', color: '#6B7280', margin: '0 0 6px' }}>Response Body</h4>
                                <pre style={{ backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0', color: '#334155', padding: 12, borderRadius: 6, fontSize: 11, overflowX: 'auto' }}>
                                    {inspectPayload.response_body}
                                </pre>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
