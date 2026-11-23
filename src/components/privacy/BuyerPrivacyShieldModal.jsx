import React, { useState, useEffect } from 'react';
import { getApiBaseUrl } from '@/utils/apiBase';

export default function BuyerPrivacyShieldModal({ isOpen, onClose, userId = 1 }) {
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden text-slate-100 animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-xl font-bold">
              🛡️
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">My Shared Contacts & Anti-Spam Privacy Shield</h2>
              <p className="text-xs text-slate-400">Your phone number is never broadcast. Revoke access from individual sellers at any time.</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-2 rounded-lg text-lg">✕</button>
        </div>

        {/* VIP Pass Banner */}
        <div className="px-6 py-4 bg-gradient-to-r from-indigo-950/60 to-purple-950/60 border-b border-indigo-900/40 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {vipPass?.tier === 'VIP_MONTHLY' || vipPass?.tier === 'VIP_ANNUAL' ? '⭐ VIP OWNER-DIRECT PASS' : 'STANDARD BUYER PASS'}
              </span>
              {vipPass?.early_access_minutes > 0 && (
                <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full border border-amber-500/30">
                  ⚡ 30-Min Early Access
                </span>
              )}
            </div>
            <p className="text-sm text-slate-300 mt-1 font-medium">
              Owner Unlocks: <span className="text-white font-bold">{Math.max(0, (vipPass?.monthly_owner_unlock_limit || 3) - (vipPass?.unlocks_used_this_month || 0))} remaining</span> this month (out of {vipPass?.monthly_owner_unlock_limit || 3}).
            </p>
          </div>
          {vipPass?.tier === 'FREE' && (
            <button
              onClick={handleUpgradeVip}
              disabled={loading}
              className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition-all"
            >
              👑 Upgrade to VIP (25 Unlocks)
            </button>
          )}
        </div>

        {/* Feedback message */}
        {feedback && (
          <div className="mx-6 mt-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
            <span>✓</span> {feedback}
          </div>
        )}

        {/* Grants Content */}
        <div className="p-6 max-h-[55vh] overflow-y-auto space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Active Permissions: <strong className="text-emerald-400">{data.active_shared}</strong></span>
            <span>Revoked: <strong className="text-rose-400">{data.revoked_count}</strong></span>
          </div>

          {loading ? (
            <div className="text-center py-12 text-slate-400 text-sm">Loading contact permissions...</div>
          ) : data.grants.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-slate-800 rounded-xl">
              <span className="text-3xl block mb-2">🔒</span>
              <p className="text-sm text-slate-400 font-medium">No seller currently has access to your contact number.</p>
              <p className="text-xs text-slate-500 mt-1">When you unlock a property seller, they will be listed here with individual revoke controls.</p>
            </div>
          ) : (
            data.grants.map((grant) => (
              <div
                key={grant.id}
                className={`p-4 rounded-xl border transition-all flex flex-wrap items-center justify-between gap-3 ${
                  grant.status === 'REVOKED'
                    ? 'bg-slate-900/40 border-slate-800/60 opacity-60'
                    : 'bg-slate-800/40 border-slate-700/80 hover:border-slate-600'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-semibold text-white">{grant.seller_name}</h4>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      grant.status === 'ACTIVE'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {grant.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Property: <span className="text-slate-300">{grant.property_title || 'Direct Listing'}</span>
                  </p>
                  {grant.virtual_number && (
                    <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px]">
                      <span className="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 font-mono">
                        Virtual Line: {grant.virtual_number}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-700/60 text-slate-300 border border-slate-600/40">
                        Bridge: {grant.bridge_status || 'ACTIVE'}
                      </span>
                      <span className="text-slate-400">
                        Relayed calls: <strong className="text-white">{grant.calls_relayed_count ?? 0}</strong>
                      </span>
                    </div>
                  )}
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Unlocked: {new Date(grant.unlocked_at).toLocaleDateString()}
                    {grant.revoked_at && ` • Revoked: ${new Date(grant.revoked_at).toLocaleDateString()}`}
                  </p>
                </div>

                {grant.status === 'ACTIVE' ? (
                  <button
                    onClick={() => handleRevoke(grant.id)}
                    disabled={revokingId === grant.id}
                    className="px-3.5 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-semibold rounded-lg transition-colors"
                  >
                    {revokingId === grant.id ? 'Revoking...' : 'Revoke Contact Access'}
                  </button>
                ) : (
                  <span className="text-xs text-slate-500 italic">Access Blocked</span>
                )}
              </div>
            ))
          )}

          {/* Masked Call Relay Audit Log */}
          <div className="pt-4 mt-4 border-t border-slate-800">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Masked Call Relay Audit Log ({callLogs.length})
            </h4>
            {callLogs.length === 0 ? (
              <p className="text-xs text-slate-500">No calls relayed through virtual numbers yet.</p>
            ) : (
              <div className="space-y-2">
                {callLogs.slice(0, 8).map((log) => (
                  <div key={log.id} className="p-2.5 rounded-lg bg-slate-800/50 border border-slate-700/60 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-slate-200 font-medium">{log.from_masked || 'Protected'} → {log.to_masked || 'Masked'}</span>
                      <span className="text-slate-500 ml-2">({log.provider || 'internal_bridge'} • {log.duration_seconds || 0}s)</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      log.call_status === 'BLOCKED_REVOKED'
                        ? 'bg-rose-500/15 text-rose-300'
                        : 'bg-emerald-500/15 text-emerald-300'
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
        <div className="px-6 py-4 bg-slate-900 border-t border-slate-800 flex justify-between items-center text-xs text-slate-500">
          <span>Compliant with DPDP Act 2023 & Zero-Spam Guarantee</span>
          <button onClick={onClose} className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-lg">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
