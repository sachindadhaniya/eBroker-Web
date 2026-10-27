import React, { useState, useEffect } from 'react';

/**
 * DpdpConsentLedgerModal
 * 
 * Digital Personal Data Protection Act (DPDP Act 2023) Consent Ledger
 * Allows property seekers to review all active data consent grants and exercise
 * statutory 1-click consent revocation with instant marketing halt.
 */
const DpdpConsentLedgerModal = ({ isOpen, onClose, userId, userPhone }) => {
  const [consents, setConsents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [revokingId, setRevokingId] = useState(null);
  const [actionMessage, setActionMessage] = useState(null);

  useEffect(() => {
    if (isOpen && (userId || userPhone)) {
      fetchConsents();
    }
  }, [isOpen, userId, userPhone]);

  const fetchConsents = async () => {
    setLoading(true);
    setActionMessage(null);
    try {
      const query = new URLSearchParams();
      if (userId) query.append('user_id', userId);
      if (userPhone) query.append('phone', userPhone);

      const response = await fetch(`/api/v1/privacy/dpdp-consents?${query.toString()}`);
      const data = await response.json();
      if (data.success) {
        setConsents(data.data || []);
      }
    } catch (err) {
      console.error('Failed to load DPDP consent ledger:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (consentId, consentType) => {
    setRevokingId(consentId);
    setActionMessage(null);
    try {
      const response = await fetch('/api/v1/privacy/dpdp-consents/withdraw', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          consent_id: consentId,
          withdrawal_reason: 'User exercised DPDP Act statutory right to withdraw marketing / sharing consent.',
        }),
      });

      const data = await response.json();
      if (data.success) {
        setActionMessage({
          type: 'success',
          text: `Consent for "${consentType}" successfully revoked. WhatsApp & promotional pings halted immediately.`,
        });
        fetchConsents();
      } else {
        throw new Error(data.message || 'Failed to revoke consent');
      }
    } catch (err) {
      setActionMessage({
        type: 'error',
        text: err.message || 'Failed to process statutory consent withdrawal.',
      });
    } finally {
      setRevokingId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-indigo-900 via-blue-900 to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-blue-500/20 rounded-xl border border-blue-400/30 text-2xl">
              🛡️
            </div>
            <div>
              <h3 className="text-xl font-bold tracking-tight">DPDP Privacy & Consent Ledger</h3>
              <p className="text-xs text-blue-200 font-medium">
                Digital Personal Data Protection Act, 2023 — Statutory Consent Governance
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-white/10 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Statutory Notice */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl flex items-start space-x-3">
            <span className="text-xl">⚖️</span>
            <div className="text-xs text-blue-900 leading-relaxed">
              <strong className="font-semibold block text-blue-950 mb-0.5">Your Statutory Rights under DPDP Act 2023:</strong>
              You hold complete sovereignty over your personal telephone, contact information, and property viewing logs. 
              Withdrawing consent immediately revokes authorization for eBroker, associated builders, and verified brokers to contact you.
            </div>
          </div>

          {actionMessage && (
            <div
              className={`p-3.5 rounded-xl text-xs font-medium border flex items-center space-x-2 ${
                actionMessage.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}
            >
              <span>{actionMessage.type === 'success' ? '✅' : '⚠️'}</span>
              <span>{actionMessage.text}</span>
            </div>
          )}

          {/* Consent Entries List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Granted Consents ({consents.length})
              </span>
              <button
                onClick={fetchConsents}
                className="text-xs text-blue-600 hover:text-blue-800 font-semibold"
              >
                🔄 Refresh Ledger
              </button>
            </div>

            {loading ? (
              <div className="py-12 text-center text-slate-500 text-sm">
                <svg className="animate-spin h-6 w-6 text-blue-600 mx-auto mb-2" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Loading encrypted consent records...
              </div>
            ) : consents.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-sm border-2 border-dashed border-slate-200 rounded-2xl">
                <span>🛡️</span>
                <p className="mt-1 font-semibold text-slate-700">No active consent records found</p>
                <p className="text-xs text-slate-400">All marketing channels are currently opted out.</p>
              </div>
            ) : (
              consents.map((item) => (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    item.status === 'ACTIVE'
                      ? 'bg-white border-slate-200 shadow-sm hover:shadow-md'
                      : 'bg-slate-50/70 border-slate-200 opacity-60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-bold text-slate-800">
                          {item.consent_type?.replace(/_/g, ' ')}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                            item.status === 'ACTIVE'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-rose-100 text-rose-800 border border-rose-300'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.purpose_description}
                      </p>
                      <div className="text-[11px] text-slate-400 space-x-3 pt-1">
                        <span>Channel: <strong>{item.collection_channel}</strong></span>
                        <span>•</span>
                        <span>Granted: {new Date(item.consented_at).toLocaleDateString()}</span>
                        {item.withdrawn_at && (
                          <>
                            <span>•</span>
                            <span className="text-rose-600 font-semibold">
                              Revoked: {new Date(item.withdrawn_at).toLocaleDateString()}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {item.status === 'ACTIVE' && (
                      <button
                        onClick={() => handleWithdraw(item.id, item.consent_type)}
                        disabled={revokingId === item.id}
                        className="px-3.5 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-300 rounded-xl text-xs font-bold transition-all whitespace-nowrap disabled:opacity-50 flex items-center space-x-1"
                      >
                        {revokingId === item.id ? (
                          <span>Revoking...</span>
                        ) : (
                          <>
                            <span>Revoke</span>
                            <span>🔒</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>Compliant with Indian DPDP Act 2023 Rules</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-semibold transition-colors"
          >
            Close Ledger
          </button>
        </div>
      </div>
    </div>
  );
};

export default DpdpConsentLedgerModal;
