import React, { useState, useEffect } from 'react';
import { getApiBaseUrl } from '@/utils/apiBase';
import { useAccessibleDialog } from '@/hooks/useAccessibleDialog';

export default function BuyerPrivacyShieldModal({ isOpen, onClose, userId = 1 }) {
  const dialogRef = useAccessibleDialog(isOpen, onClose);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState({ grants: [], total_shared: 0, active_shared: 0, revoked_count: 0 });
  const [vipPass, setVipPass] = useState(null);
  const [callLogs, setCallLogs] = useState([]);
  const [revokingId, setRevokingId] = useState(null);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  const loadData = async () => {
    setLoading(true);
    const apiBase = getApiBaseUrl();
    try {
      const [res, passRes, logsRes] = await Promise.all([
        fetch(`${apiBase}/v1/privacy-shield/grants?user_id=${userId}`),
        fetch(`${apiBase}/v1/privacy-shield/vip-pass?user_id=${userId}`),
        fetch(`${apiBase}/v1/privacy-shield/call-logs?user_id=${userId}`),
      ]);

      const json = await res.json();
      if (!json.error && json.data) {
        setData(json.data);
      }

      const passJson = await passRes.json();
      if (!passJson.error) {
        setVipPass(passJson.pass);
      }

      const logsJson = await logsRes.json();
      if (!logsJson.error && Array.isArray(logsJson.logs)) {
        setCallLogs(logsJson.logs);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (grantId) => {
    setRevokingId(grantId);
    setFeedback('');
    try {
      const res = await fetch(`${getApiBaseUrl()}/v1/privacy-shield/revoke`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grant_id: grantId, user_id: userId }),
      });
      const json = await res.json();
      if (!json.error) {
        setFeedback('Contact access successfully revoked. The seller can no longer contact you.');
        loadData();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setRevokingId(null);
    }
  };

  const handleUpgradeVip = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${getApiBaseUrl()}/v1/privacy-shield/vip-pass/upgrade`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: userId, tier: 'VIP_MONTHLY' }),
      });
      const json = await res.json();
      if (!json.error) {
        setVipPass(json.pass);
        setFeedback('Upgraded to VIP Owner-Direct Pass! You now have 25 direct owner unlocks per month.');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Buyer Privacy Shield"
        className="bg-card border border-border w-full max-w-3xl rounded-2xl shadow-card overflow-hidden text-card-foreground animate-in fade-in zoom-in duration-200 text-start"
      >
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-border flex justify-between items-center bg-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-success-soft border border-success/25 flex items-center justify-center text-success text-xl font-bold shrink-0">
              🛡️
            </div>
            <div>
              <h2 className="text-xl font-semibold text-foreground">My Shared Contacts &amp; Anti-Spam Privacy Shield</h2>
              <p className="text-xs text-muted-foreground">Your phone number is never broadcast. Revoke access from individual sellers at any time.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-muted-foreground hover:text-foreground p-2 rounded-xl text-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            ✕
          </button>
        </div>

        {/* VIP Pass Banner */}
        <div className="px-6 py-4 bg-primary/10 border-b border-border flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/25">
                {vipPass?.tier === 'VIP_MONTHLY' || vipPass?.tier === 'VIP_ANNUAL' ? '⭐ VIP OWNER-DIRECT PASS' : 'STANDARD BUYER PASS'}
              </span>
              {vipPass?.early_access_minutes > 0 && (
                <span className="text-xs bg-warning-soft text-warning px-2 py-0.5 rounded-full border border-warning/25">
                  ⚡ 30-Min Early Access
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground mt-1 font-medium">
              Owner Unlocks: <span className="text-foreground font-bold">{Math.max(0, (vipPass?.monthly_owner_unlock_limit || 3) - (vipPass?.unlocks_used_this_month || 0))} remaining</span> this month (out of {vipPass?.monthly_owner_unlock_limit || 3}).
            </p>
          </div>
          {vipPass?.tier === 'FREE' && (
            <button
              type="button"
              onClick={handleUpgradeVip}
              disabled={loading}
              className="px-4 py-2 bg-warning hover:bg-warning/90 text-warning-foreground font-bold text-xs rounded-xl shadow-soft-xs transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            >
              👑 Upgrade to VIP (25 Unlocks)
            </button>
          )}
        </div>

        {/* Feedback message */}
        {feedback && (
          <div className="mx-6 mt-4 p-3 bg-success-soft border border-success/25 rounded-xl text-success text-xs flex items-center gap-2">
            <span>✓</span> {feedback}
          </div>
        )}

        {/* Grants Content */}
        <div className="p-6 max-h-[55vh] overflow-y-auto space-y-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
            <span>Active Permissions: <strong className="text-success">{data.active_shared}</strong></span>
            <span>Revoked: <strong className="text-destructive">{data.revoked_count}</strong></span>
          </div>

          {loading ? (
            <div className="text-center py-12 text-muted-foreground text-sm">Loading contact permissions...</div>
          ) : data.grants.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-border rounded-xl">
              <span className="text-3xl block mb-2">🔒</span>
              <p className="text-sm text-muted-foreground font-medium">No seller currently has access to your contact number.</p>
              <p className="text-xs text-muted-foreground/80 mt-1">When you unlock a property seller, they will be listed here with individual revoke controls.</p>
            </div>
          ) : (
            data.grants.map((grant) => (
              <div
                key={grant.id}
                className={`p-4 rounded-xl border transition-all flex flex-wrap items-center justify-between gap-3 ${
                  grant.status === 'REVOKED'
                    ? 'bg-muted/30 border-border opacity-60'
                    : 'bg-muted/50 border-border hover:border-primary/40'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-foreground">{grant.seller_name}</h4>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      grant.status === 'ACTIVE'
                        ? 'bg-success-soft text-success border border-success/20'
                        : 'bg-danger-soft text-destructive border border-destructive/20'
                    }`}>
                      {grant.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Property: <span className="text-foreground">{grant.property_title || 'Direct Listing'}</span>
                  </p>
                  {grant.virtual_number && (
                    <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px]">
                      <span className="px-2 py-0.5 rounded-lg bg-primary/10 text-primary border border-primary/25 font-mono">
                        Virtual Line: {grant.virtual_number}
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-muted text-muted-foreground border border-border">
                        Bridge: {grant.bridge_status || 'ACTIVE'}
                      </span>
                      <span className="text-muted-foreground">
                        Relayed calls: <strong className="text-foreground">{grant.calls_relayed_count ?? 0}</strong>
                      </span>
                    </div>
                  )}
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Unlocked: {new Date(grant.unlocked_at).toLocaleDateString()}
                    {grant.revoked_at && ` • Revoked: ${new Date(grant.revoked_at).toLocaleDateString()}`}
                  </p>
                </div>

                {grant.status === 'ACTIVE' ? (
                  <button
                    type="button"
                    onClick={() => handleRevoke(grant.id)}
                    disabled={revokingId === grant.id}
                    className="px-3.5 py-1.5 bg-danger-soft hover:bg-destructive/20 border border-destructive/30 text-destructive text-xs font-semibold rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                  >
                    {revokingId === grant.id ? 'Revoking...' : 'Revoke Contact Access'}
                  </button>
                ) : (
                  <span className="text-xs text-muted-foreground italic">Access Blocked</span>
                )}
              </div>
            ))
          )}

          {/* Masked Call Relay Audit Log */}
          <div className="pt-4 mt-4 border-t border-border">
            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
              Masked Call Relay Audit Log ({callLogs.length})
            </h4>
            {callLogs.length === 0 ? (
              <p className="text-xs text-muted-foreground">No calls relayed through virtual numbers yet.</p>
            ) : (
              <div className="space-y-2">
                {callLogs.slice(0, 8).map((log) => (
                  <div key={log.id} className="p-2.5 rounded-xl bg-muted/50 border border-border flex items-center justify-between text-xs">
                    <div>
                      <span className="text-foreground font-medium">{log.from_masked || 'Protected'} → {log.to_masked || 'Masked'}</span>
                      <span className="text-muted-foreground ms-2">({log.provider || 'internal_bridge'} • {log.duration_seconds || 0}s)</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      log.call_status === 'BLOCKED_REVOKED'
                        ? 'bg-danger-soft text-destructive'
                        : 'bg-success-soft text-success'
                    }`}>
                      {log.call_status || 'RELAYED'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-muted/40 border-t border-border flex justify-between items-center text-xs text-muted-foreground">
          <span>Compliant with DPDP Act 2023 &amp; Zero-Spam Guarantee</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-secondary hover:bg-secondary/80 text-secondary-foreground border border-border font-medium rounded-xl transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
