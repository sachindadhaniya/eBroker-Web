'use client';

import React, { useEffect, useRef, useState } from 'react';
import Cookies from 'js-cookie';
import { store } from '@/redux/store';
import { getApiBaseUrl } from '@/utils/apiBase';

function getAuthHeaders(extra = {}) {
  const headers = { ...extra };
  try {
    let token = store?.getState?.()?.User?.jwtToken || '';
    if (!token && typeof window !== 'undefined') {
      token =
        window.localStorage?.getItem('token') ||
        window.localStorage?.getItem('jwtToken') ||
        Cookies.get('token') ||
        Cookies.get('jwtToken') ||
        '';
    }
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Ignore storage access errors
  }
  return headers;
}

export default function NegotiationOfferRoomModal({ askingPrice = 8000000, preapprovalCode = '', propertyId = null, sellerId = null, embedded = true }) {
  const [room, setRoom] = useState(null);
  const [preapprovedVerified, setPreapprovedVerified] = useState(false);
  const [formAsk, setFormAsk] = useState(String(askingPrice));
  const [initialOffer, setInitialOffer] = useState(String(Math.round(askingPrice * 0.92)));
  const [preappInput, setPreappInput] = useState(preapprovalCode);
  const [counterAmount, setCounterAmount] = useState('');
  const [role, setRole] = useState('SELLER');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const lastEventIdRef = useRef(0);

  useEffect(() => {
    if (!room?.id || room.status === 'ACCEPTED') return;
    const poll = async () => {
      try {
        const res = await fetch(`${getApiBaseUrl()}/v1/negotiations/rooms/${room.id}/delta?since_id=${lastEventIdRef.current}`, {
          headers: getAuthHeaders(),
          credentials: 'include',
        });
        const json = await res.json();
        if (!json.error && Array.isArray(json.events) && json.events.length > 0) {
          lastEventIdRef.current = Number(json.latest_event_id || lastEventIdRef.current);
          const roomRes = await fetch(`${getApiBaseUrl()}/v1/negotiations/rooms/${room.id}`, {
            headers: getAuthHeaders(),
            credentials: 'include',
          });
          const roomJson = await roomRes.json();
          if (!roomJson.error && roomJson.room) {
            setRoom(roomJson.room);
            setPreapprovedVerified(Boolean(roomJson.preapproved_verified));
          }
        }
      } catch {
        // Silent background poll
      }
    };
    const timer = setInterval(poll, 6000);
    return () => clearInterval(timer);
  }, [room?.id, room?.status]);

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    if (!sellerId) {
      setError('Seller information is missing for this listing.');
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(`${getApiBaseUrl()}/v1/negotiations/rooms`, {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        credentials: 'include',
        body: JSON.stringify({
          property_id: propertyId,
          asking_price: Number(formAsk),
          initial_offer: Number(initialOffer),
          preapproval_code: preappInput || null,
          seller_id: Number(sellerId),
        }),
      });
      const json = await res.json();
      if (!json.error && json.room) {
        setRoom(json.room);
        setCounterAmount(String(Math.round(Number(formAsk) * 0.96)));
      } else {
        setError(json.message || 'Failed to open negotiation room.');
      }
    } catch (err) {
      setError(err.message || 'Network error.');
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (offerId, action) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${getApiBaseUrl()}/v1/negotiations/offers/${offerId}/respond`, {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        credentials: 'include',
        body: JSON.stringify({
          action,
          amount: action === 'COUNTER' ? Number(counterAmount) : undefined,
          offered_by_role: role,
        }),
      });
      const json = await res.json();
      if (!json.error && json.room) {
        setRoom(json.room);
      } else {
        setError(json.message || 'Action failed.');
      }
    } catch (err) {
      setError(err.message || 'Network error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={embedded ? 'bg-card text-card-foreground rounded-2xl border border-border shadow-card p-6 space-y-5 text-start' : 'text-start'}>
      <div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2.5 py-1 rounded-full border border-primary/20">
          Live Offer &amp; Counter-Offer Negotiation Room
        </span>
        <h3 className="text-xl font-extrabold text-foreground mt-1.5">
          Transparent Term-Sheet Bidding with Pre-Approval Verification
        </h3>
      </div>

      {!room ? (
        <form onSubmit={handleCreateRoom} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="text-xs font-bold text-foreground">Asking Price (₹)</label>
            <input type="number" value={formAsk} onChange={(e) => setFormAsk(e.target.value)} className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <div>
            <label className="text-xs font-bold text-foreground">Initial Buyer Offer (₹)</label>
            <input type="number" value={initialOffer} onChange={(e) => setInitialOffer(e.target.value)} className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <div>
            <label className="text-xs font-bold text-foreground">Pre-Approval Code (Optional)</label>
            <input type="text" placeholder="PREAPP-..." value={preappInput} onChange={(e) => setPreappInput(e.target.value)} className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <div className="md:col-span-3">
            <button type="submit" disabled={loading} className="px-5 py-2.5 bg-primary text-primary-foreground rounded-xl text-xs font-bold shadow-soft-xs hover:bg-primary/90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50">
              {loading ? 'Creating Room...' : 'Open Live Offer Room'}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-muted border border-border text-foreground flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs text-muted-foreground">Room {room.room_code} • Asking ₹{Number(room.asking_price).toLocaleString('en-IN')}</div>
              <div className="text-base font-extrabold">
                Current Offer: ₹{Number(room.current_offer_amount || 0).toLocaleString('en-IN')} ({room.status})
              </div>
            </div>
            {preapprovedVerified && (
              <span className="px-3 py-1 rounded-full bg-success-soft text-success border border-success/25 text-xs font-bold">
                Pre-Approved Buyer Verified
              </span>
            )}
          </div>

          <div className="space-y-2">
            {(room.offers || []).map((offer) => (
              <div key={offer.id} className="p-3 rounded-xl border border-border bg-muted/30 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold text-foreground">{offer.offered_by_role} ({offer.offer_type})</span>
                  <span className="ms-2 font-mono text-primary font-bold">₹{Number(offer.amount).toLocaleString('en-IN')}</span>
                  <span className="ms-2 text-muted-foreground">• {offer.status}</span>
                </div>
                {offer.status === 'PENDING' && room.status !== 'ACCEPTED' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <select value={role} onChange={(e) => setRole(e.target.value)} className="px-2 py-1.5 bg-background text-foreground border border-input rounded-xl text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      <option value="SELLER">Seller</option>
                      <option value="BUYER">Buyer</option>
                    </select>
                    <input
                      type="number"
                      value={counterAmount}
                      onChange={(e) => setCounterAmount(e.target.value)}
                      className="w-32 px-2 py-1.5 bg-background text-foreground border border-input rounded-xl text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <button type="button" onClick={() => handleRespond(offer.id, 'COUNTER')} className="px-3 py-1.5 bg-warning text-warning-foreground hover:bg-warning/90 rounded-xl font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      Counter
                    </button>
                    <button type="button" onClick={() => handleRespond(offer.id, 'ACCEPT')} className="px-3 py-1.5 bg-success text-success-foreground hover:bg-success/90 rounded-xl font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                      Accept
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {error && <div className="p-3 bg-danger-soft border border-destructive/25 text-destructive text-xs rounded-xl">{error}</div>}
    </div>
  );
}
