import React, { useState, useEffect } from 'react';
import { store } from '@/redux/store';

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

      const token = store.getState()?.User?.jwtToken;
      const response = await fetch(`/api/v1/privacy/dpdp-consents?${query.toString()}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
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
      const token = store.getState()?.User?.jwtToken;
      const response = await fetch('/api/v1/privacy/dpdp-consents/withdraw', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-card text-card-foreground rounded-2xl shadow-card border border-border max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col text-start">
        {/* Header */}
        <div className="p-6 bg-primary text-primary-foreground flex items-center justify-between border-b border-border">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-primary-foreground/15 rounded-xl border border-primary-foreground/25 text-2xl shrink-0">
              🛡️
            </div>
            <div>
              <h3 className="text-xl font-bold tracking-tight">DPDP Privacy &amp; Consent Ledger</h3>
              <p className="text-xs text-primary-foreground/80 font-medium">
                Digital Personal Data Protection Act, 2023 — Statutory Consent Governance
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 text-primary-foreground/80 hover:text-primary-foreground rounded-xl hover:bg-primary-foreground/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Statutory Notice */}
          <div className="p-4 bg-info-soft border border-info/25 rounded-2xl flex items-start gap-3">
            <span className="text-xl">⚖️</span>
            <div className="text-xs text-foreground leading-relaxed">
              <strong className="font-semibold block text-info mb-0.5">Your Statutory Rights under DPDP Act 2023:</strong>
              You hold complete sovereignty over your personal telephone, contact information, and property viewing logs. 
              Withdrawing consent immediately revokes authorization for eBroker, associated builders, and verified brokers to contact you.
            </div>
          </div>

          {actionMessage && (
            <div
              className={`p-3.5 rounded-xl text-xs font-medium border flex items-center gap-2 ${
                actionMessage.type === 'success'
                  ? 'bg-success-soft text-success border-success/25'
                  : 'bg-danger-soft text-destructive border-destructive/25'
              }`}
            >
              <span>{actionMessage.type === 'success' ? '✅' : '⚠️'}</span>
              <span>{actionMessage.text}</span>
            </div>
          )}

          {/* Consent Entries List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border">
              <span className="text-xs font-bold text-foreground uppercase tracking-wider">
                Granted Consents ({consents.length})
              </span>
              <button
                type="button"
                onClick={fetchConsents}
                className="text-xs text-primary hover:text-primary/80 font-semibold rounded-xl px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                🔄 Refresh Ledger
              </button>
            </div>

            {loading ? (
              <div className="py-12 text-center text-muted-foreground text-sm">
                <svg className="animate-spin h-6 w-6 text-primary mx-auto mb-2" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                Loading encrypted consent records...
              </div>
            ) : consents.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground text-sm border-2 border-dashed border-border rounded-2xl">
                <span>🛡️</span>
                <p className="mt-1 font-semibold text-foreground">No active consent records found</p>
                <p className="text-xs text-muted-foreground">All marketing channels are currently opted out.</p>
              </div>
            ) : (
              consents.map((item) => (
                <div
                  key={item.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    item.status === 'ACTIVE'
                      ? 'bg-card border-border shadow-card hover:shadow-card-hover'
                      : 'bg-muted/40 border-border opacity-60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-foreground">
                          {item.consent_type?.replace(/_/g, ' ')}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                            item.status === 'ACTIVE'
                              ? 'bg-success-soft text-success border border-success/25'
                              : 'bg-danger-soft text-destructive border border-destructive/25'
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {item.purpose_description}
                      </p>
                      <div className="text-[11px] text-muted-foreground flex flex-wrap items-center gap-2 pt-1">
                        <span>Channel: <strong className="text-foreground">{item.collection_channel}</strong></span>
                        <span>•</span>
                        <span>Granted: {new Date(item.consented_at).toLocaleDateString()}</span>
                        {item.withdrawn_at && (
                          <>
                            <span>•</span>
                            <span className="text-destructive font-semibold">
                              Revoked: {new Date(item.withdrawn_at).toLocaleDateString()}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {item.status === 'ACTIVE' && (
                      <button
                        type="button"
                        onClick={() => handleWithdraw(item.id, item.consent_type)}
                        disabled={revokingId === item.id}
                        className="px-3.5 py-1.5 bg-danger-soft text-destructive hover:bg-destructive/20 border border-destructive/30 rounded-xl text-xs font-bold transition-all whitespace-nowrap disabled:opacity-50 flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
        <div className="p-4 bg-muted/50 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
          <span>Compliant with Indian DPDP Act 2023 Rules</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-secondary hover:bg-secondary/80 text-secondary-foreground border border-border rounded-xl font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Close Ledger
          </button>
        </div>
      </div>
    </div>
  );
};

export default DpdpConsentLedgerModal;
