import React, { useState, useEffect } from 'react';
import { store } from '@/redux/store';
import { getApiBaseUrl } from '@/utils/apiBase';

const getAuthHeaders = (extra = {}) => {
    const token = store.getState()?.User?.jwtToken;
    return {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...extra,
    };
};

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
            const res = await fetch(`${getApiBaseUrl()}/v1/builder/webhooks?builder_id=${builderId}`, {
                headers: getAuthHeaders(),
            });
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
            const res = await fetch(`${getApiBaseUrl()}/v1/builder/webhooks/${webhookId}/deliveries`, {
                headers: getAuthHeaders(),
            });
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
            const res = await fetch(`${getApiBaseUrl()}/v1/builder/webhooks`, {
                method: 'POST',
                headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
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
            const res = await fetch(`${getApiBaseUrl()}/v1/builder/webhooks/${webhookId}/test`, { method: 'POST', headers: getAuthHeaders() });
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
            const res = await fetch(`${getApiBaseUrl()}/v1/builder/webhooks/deliveries/${deliveryId}/retry`, { method: 'POST', headers: getAuthHeaders() });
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
                return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">✓ DELIVERED</span>;
            case 'RETRYING':
                return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-400">↻ RETRYING</span>;
            case 'FAILED':
                return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-destructive/15 text-destructive">✕ FAILED</span>;
            default:
                return <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-muted text-muted-foreground">⏳ PENDING</span>;
        }
    };

    return (
        <div className="max-w-6xl mx-auto px-4 py-6 text-foreground font-sans">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-border">
                <div>
                    <h1 className="text-2xl font-extrabold text-foreground m-0">
                        🔌 Enterprise Outbound CRM Webhook Hub
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Real-time lead push to external builder CRMs (Sell.Do, LeadSquared, Zoho CRM) with HMAC-SHA256 signing & 5-retry exponential backoff.
                    </p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="bg-primary text-primary-foreground hover:opacity-90 px-4 py-2.5 rounded-xl font-semibold text-sm shadow-card transition-opacity shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    + Add CRM Webhook
                </button>
            </div>

            {/* Main Content Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
                {/* Left Sidebar: Webhook Endpoints List */}
                <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                        Configured Webhooks ({webhooks.length})
                    </h3>
                    <div className="flex flex-col gap-2.5">
                        {webhooks.map((wh) => {
                            const isSelected = selectedWebhook?.id === wh.id;
                            return (
                                <div
                                    key={wh.id}
                                    onClick={() => selectWebhook(wh)}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') selectWebhook(wh); }}
                                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                        isSelected
                                            ? 'border-2 border-primary bg-primary/10 shadow-card'
                                            : 'border-border bg-card hover:border-primary/40 shadow-soft-xs'
                                    }`}
                                >
                                    <div className="flex justify-between items-center mb-1.5">
                                        <span className="text-xs font-extrabold text-primary bg-primary/10 px-2 py-0.5 rounded-lg">
                                            {wh.crm_type}
                                        </span>
                                        <span className={`text-[11px] font-semibold ${wh.is_active ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted-foreground'}`}>
                                            {wh.is_active ? '● Active' : '○ Inactive'}
                                        </span>
                                    </div>
                                    <div className="text-[13px] font-semibold text-foreground break-all">
                                        {wh.webhook_url}
                                    </div>
                                    <div className="text-[11px] text-muted-foreground mt-1.5 flex justify-between">
                                        <span>Retries: {wh.retry_limit ?? 5}</span>
                                        <span>Status: {wh.last_status ?? 'Idle'}</span>
                                    </div>
                                </div>
                            );
                        })}

                        {webhooks.length === 0 && !loading && (
                            <div className="p-6 text-center border border-dashed border-border rounded-2xl text-muted-foreground text-xs bg-card">
                                No webhooks configured. Add your first CRM endpoint to begin syncing leads.
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Pane: Selected Webhook Details & Delivery Inspector */}
                {selectedWebhook ? (
                    <div className="min-w-0">
                        {/* Selected Webhook Summary Card */}
                        <div className="bg-card border border-border rounded-2xl p-5 mb-5 shadow-card">
                            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        <h2 className="text-lg font-bold text-foreground m-0">
                                            {selectedWebhook.crm_type} Destination
                                        </h2>
                                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">
                                            Max 5 Retries
                                        </span>
                                    </div>
                                    <p className="mt-1.5 mb-2.5 text-[13px] text-muted-foreground break-all">
                                        <strong className="text-foreground">Endpoint:</strong> {selectedWebhook.webhook_url}
                                    </p>
                                    <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                                        <div>
                                            <strong className="text-foreground">HMAC Secret:</strong> <code className="bg-muted px-1.5 py-0.5 rounded text-foreground">{selectedWebhook.secret_key ? `${selectedWebhook.secret_key.substring(0, 14)}...` : 'whsec_••••'}</code>
                                        </div>
                                        <div>
                                            <strong className="text-foreground">Events:</strong> {(selectedWebhook.events || ['lead.created']).join(', ')}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-2 shrink-0">
                                    <button
                                        onClick={() => handleSendTestPing(selectedWebhook.id)}
                                        disabled={testingWebhookId === selectedWebhook.id}
                                        className="bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        {testingWebhookId === selectedWebhook.id ? 'Sending Ping...' : '⚡ Test Connection'}
                                    </button>
                                </div>
                            </div>

                            {/* Test Result Toast */}
                            {testResult && (
                                <div className={`mt-3 p-3 rounded-xl text-xs font-medium ${testResult.error ? 'bg-destructive/15 text-destructive border border-destructive/30' : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'}`}>
                                    {testResult.message}
                                </div>
                            )}
                        </div>

                        {/* Delivery Metrics Bar */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                            <div className="bg-card border border-border rounded-2xl p-3.5 text-center shadow-card">
                                <div className="text-xl font-extrabold text-foreground">{metrics.total}</div>
                                <div className="text-[11px] text-muted-foreground uppercase font-semibold">Total Attempts</div>
                            </div>
                            <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-2xl p-3.5 text-center shadow-card">
                                <div className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">{metrics.delivered}</div>
                                <div className="text-[11px] text-emerald-700 dark:text-emerald-300 uppercase font-semibold">Delivered (2xx)</div>
                            </div>
                            <div className="bg-amber-500/10 border border-amber-500/25 rounded-2xl p-3.5 text-center shadow-card">
                                <div className="text-xl font-extrabold text-amber-600 dark:text-amber-400">{metrics.retrying}</div>
                                <div className="text-[11px] text-amber-700 dark:text-amber-300 uppercase font-semibold">Retrying (Backoff)</div>
                            </div>
                            <div className="bg-destructive/10 border border-destructive/25 rounded-2xl p-3.5 text-center shadow-card">
                                <div className="text-xl font-extrabold text-destructive">{metrics.failed}</div>
                                <div className="text-[11px] text-destructive uppercase font-semibold">Failed / Dead</div>
                            </div>
                        </div>

                        {/* Real-Time Delivery Inspector Table */}
                        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-card">
                            <div className="px-5 py-3.5 border-b border-border flex justify-between items-center">
                                <h3 className="text-[15px] font-bold text-foreground m-0">
                                    🔍 Real-Time Delivery Inspector
                                </h3>
                                <button
                                    onClick={() => loadDeliveries(selectedWebhook.id)}
                                    className="text-primary hover:underline text-xs font-semibold cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    ↻ Refresh Logs
                                </button>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full border-collapse text-[13px] text-start">
                                    <thead>
                                        <tr className="bg-muted/60 border-b border-border text-muted-foreground text-[11px] uppercase">
                                            <th className="px-3.5 py-2.5 text-start">Status</th>
                                            <th className="px-3.5 py-2.5 text-start">HTTP Code</th>
                                            <th className="px-3.5 py-2.5 text-start">Event</th>
                                            <th className="px-3.5 py-2.5 text-start">Attempt</th>
                                            <th className="px-3.5 py-2.5 text-start">Latency</th>
                                            <th className="px-3.5 py-2.5 text-start">Timestamp</th>
                                            <th className="px-3.5 py-2.5 text-end">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {deliveries.map((del) => (
                                            <tr key={del.id} className="border-b border-border/60 hover:bg-muted/30 transition-colors">
                                                <td className="px-3.5 py-3">{getStatusBadge(del.status)}</td>
                                                <td className="px-3.5 py-3 font-mono font-semibold text-foreground">
                                                    {del.response_status ? `${del.response_status}` : '—'}
                                                </td>
                                                <td className="px-3.5 py-3">
                                                    <span className="bg-muted text-foreground px-2 py-0.5 rounded text-[11px]">
                                                        {del.event}
                                                    </span>
                                                </td>
                                                <td className="px-3.5 py-3 text-foreground">{del.attempt} / 5</td>
                                                <td className="px-3.5 py-3 text-foreground">{del.duration_ms ? `${del.duration_ms}ms` : '—'}</td>
                                                <td className="px-3.5 py-3 text-muted-foreground text-xs">
                                                    {new Date(del.created_at).toLocaleTimeString()}
                                                </td>
                                                <td className="px-3.5 py-3 text-end">
                                                    <button
                                                        onClick={() => setInspectPayload(del)}
                                                        className="border border-border bg-background hover:bg-muted text-foreground rounded-lg px-2.5 py-1 text-[11px] font-medium me-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                    >
                                                        Payload
                                                    </button>
                                                    {del.status !== 'DELIVERED' && (
                                                        <button
                                                            onClick={() => handleRetryDelivery(del.id)}
                                                            disabled={retryingDeliveryId === del.id}
                                                            className="bg-amber-500 hover:bg-amber-600 text-white rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                        >
                                                            {retryingDeliveryId === del.id ? '...' : '↻ Retry'}
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}

                                        {deliveries.length === 0 && (
                                            <tr>
                                                <td colSpan={7} className="p-8 text-center text-muted-foreground text-xs">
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
                    <div className="bg-card border border-dashed border-border rounded-2xl p-12 text-center text-muted-foreground text-sm">
                        Select or configure a CRM webhook from the left pane to view deliveries and metrics.
                    </div>
                )}
            </div>

            {/* Modal: Create Webhook */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-[1000] p-4">
                    <div className="bg-card text-card-foreground border border-border rounded-2xl p-6 max-w-lg w-full shadow-soft-lg">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="m-0 text-lg font-bold text-foreground">Connect Builder CRM</h3>
                            <button onClick={() => setShowCreateModal(false)} className="text-muted-foreground hover:text-foreground text-lg p-1 rounded-lg hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">✕</button>
                        </div>

                        <form onSubmit={handleCreateWebhook} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-foreground mb-1.5">CRM Platform</label>
                                <select
                                    value={formData.crm_type}
                                    onChange={(e) => setFormData({ ...formData, crm_type: e.target.value })}
                                    className="w-full px-3 py-2 rounded-xl border border-input bg-background text-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    {CRM_OPTIONS.map((opt) => (
                                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-foreground mb-1.5">Webhook Ingestion URL *</label>
                                <input
                                    type="url"
                                    required
                                    placeholder="https://api.sell.do/api/leads or https://api-in.leadsquared.com/..."
                                    value={formData.webhook_url}
                                    onChange={(e) => setFormData({ ...formData, webhook_url: e.target.value })}
                                    className="w-full px-3 py-2 rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-foreground mb-1.5">API Key / Auth Token (Optional)</label>
                                <input
                                    type="text"
                                    placeholder="Sell.Do API Key / LeadSquared AccessKey / Bearer Token"
                                    value={formData.api_key}
                                    onChange={(e) => setFormData({ ...formData, api_key: e.target.value })}
                                    className="w-full px-3 py-2 rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                />
                            </div>

                            <div className="flex justify-end gap-2.5 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="px-4 py-2 rounded-xl border border-border bg-card text-foreground hover:bg-muted text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-xl bg-primary text-primary-foreground hover:opacity-90 font-semibold text-sm transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-[1000] p-4">
                    <div className="bg-card text-card-foreground border border-border rounded-2xl p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-soft-lg space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="m-0 text-base font-bold text-foreground">
                                Delivery #{inspectPayload.id} Payload & Headers
                            </h3>
                            <button onClick={() => setInspectPayload(null)} className="text-muted-foreground hover:text-foreground text-lg p-1 rounded-lg hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">✕</button>
                        </div>

                        <div>
                            <h4 className="text-xs uppercase font-bold text-muted-foreground mb-1.5">Request Headers (with HMAC)</h4>
                            <pre className="bg-slate-900 text-slate-200 p-3 rounded-xl text-[11px] overflow-x-auto border border-border">
                                {JSON.stringify(inspectPayload.request_headers, null, 2)}
                            </pre>
                        </div>

                        <div>
                            <h4 className="text-xs uppercase font-bold text-muted-foreground mb-1.5">Request Body (Formatted for {inspectPayload.crm_type})</h4>
                            <pre className="bg-slate-900 text-slate-200 p-3 rounded-xl text-[11px] overflow-x-auto border border-border">
                                {inspectPayload.request_payload}
                            </pre>
                        </div>

                        {inspectPayload.response_body && (
                            <div>
                                <h4 className="text-xs uppercase font-bold text-muted-foreground mb-1.5">Response Body</h4>
                                <pre className="bg-muted border border-border text-foreground p-3 rounded-xl text-[11px] overflow-x-auto">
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
