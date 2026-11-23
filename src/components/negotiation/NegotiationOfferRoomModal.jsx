'use client';

import React, { useEffect, useRef, useState } from 'react';
import { getApiBaseUrl } from '@/utils/apiBase';

export default function NegotiationOfferRoomModal({ askingPrice = 8000000, preapprovalCode = '', embedded = true }) {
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
        const res = await fetch(`${getApiBaseUrl()}/v1/negotiations/rooms/${room.id}/delta?since_id=${lastEventIdRef.current}`);
        const json = await res.json();
        if (!json.error && Array.isArray(json.events) && json.events.length > 0) {
          lastEventIdRef.current = Number(json.latest_event_id || lastEventIdRef.current);
          const roomRes = await fetch(`${getApiBaseUrl()}/v1/negotiations/rooms/${room.id}`);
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
    try {
      const res = await fetch(`${getApiBaseUrl()}/v1/negotiations/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          asking_price: Number(formAsk),
          initial_offer: Number(initialOffer),
          preapproval_code: preappInput || null,
          seller_id: 2,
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
        headers: { 'Content-Type': 'application/json' },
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
    <div className={embedded ? 'bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-5' : ''}>
      <div>
        <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
          Live Offer &amp; Counter-Offer Negotiation Room
        </span>
        <h3 className="text-xl font-extrabold text-slate-900 mt-1">
          Transparent Term-Sheet Bidding with Pre-Approval Verification
        </h3>
      </div>

      {!room ? (
        <form onSubmit={handleCreateRoom} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="text-xs font-bold text-slate-700">Asking Price (₹)</label>
            <input type="number" value={formAsk} onChange={(e) => setFormAsk(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-xl text-sm" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700">Initial Buyer Offer (₹)</label>
            <input type="number" value={initialOffer} onChange={(e) => setInitialOffer(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-xl text-sm" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700">Pre-Approval Code (Optional)</label>
            <input type="text" placeholder="PREAPP-..." value={preappInput} onChange={(e) => setPreappInput(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-xl text-sm" />
          </div>
          <div className="md:col-span-3">
            <button type="submit" disabled={loading} className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow hover:bg-indigo-700">
              {loading ? 'Creating Room...' : 'Open Live Offer Room'}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs text-slate-400">Room {room.room_code} • Asking ₹{Number(room.asking_price).toLocaleString('en-IN')}</div>
              <div className="text-base font-extrabold">
                Current Offer: ₹{Number(room.current_offer_amount || 0).toLocaleString('en-IN')} ({room.status})
              </div>
            </div>
            {preapprovedVerified && (
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold">
                Pre-Approved Buyer Verified
              </span>
            )}
          </div>

          <div className="space-y-2">
            {(room.offers || []).map((offer) => (
              <div key={offer.id} className="p-3 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold text-slate-900">{offer.offered_by_role} ({offer.offer_type})</span>
                  <span className="ml-2 font-mono text-indigo-700 font-bold">₹{Number(offer.amount).toLocaleString('en-IN')}</span>
                  <span className="ml-2 text-slate-500">• {offer.status}</span>
                </div>
                {offer.status === 'PENDING' && room.status !== 'ACCEPTED' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <select value={role} onChange={(e) => setRole(e.target.value)} className="px-2 py-1 border rounded-lg text-xs">
                      <option value="SELLER">Seller</option>
                      <option value="BUYER">Buyer</option>
                    </select>
                    <input
                      type="number"
                      value={counterAmount}
                      onChange={(e) => setCounterAmount(e.target.value)}
                      className="w-32 px-2 py-1 border rounded-lg text-xs"
                    />
                    <button type="button" onClick={() => handleRespond(offer.id, 'COUNTER')} className="px-3 py-1 bg-amber-500 text-white rounded-lg font-bold">
                      Counter
                    </button>
                    <button type="button" onClick={() => handleRespond(offer.id, 'ACCEPT')} className="px-3 py-1 bg-emerald-600 text-white rounded-lg font-bold">
                      Accept
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {error && <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">{error}</div>}
    </div>
  );
}
