'use client';

import React, { useEffect, useState } from 'react';
import { getApiBaseUrl } from '@/utils/apiBase';

export default function EmbeddedVideoTourModal({ isOpen, onClose, visitId, participantName = 'Buyer Guest' }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [session, setSession] = useState(null);
  const [consent, setConsent] = useState(false);
  const [savingConsent, setSavingConsent] = useState(false);

  useEffect(() => {
    if (!isOpen || !visitId) return;

    let active = true;
    const loadSession = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(
          `${getApiBaseUrl()}/v1/nri/video-visits/${visitId}/room-token?name=${encodeURIComponent(participantName)}&role=GUEST`
        );
        const json = await res.json();
        if (!active) return;
        if (!json.error && json.session) {
          setSession(json.session);
          setConsent(Boolean(json.session.recording_consent));
        } else {
          setError(json.message || 'Unable to load WebRTC room token.');
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to connect to video tour engine.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSession();
    return () => {
      active = false;
    };
  }, [isOpen, visitId, participantName]);

  const handleConsentToggle = async (nextValue) => {
    setConsent(nextValue);
    setSavingConsent(true);
    try {
      await fetch(`${getApiBaseUrl()}/v1/nri/video-visits/${visitId}/recording-consent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recording_consent: nextValue }),
      });
    } catch (err) {
      console.error('Recording consent update failed:', err);
    } finally {
      setSavingConsent(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-card text-card-foreground rounded-2xl shadow-card w-full max-w-5xl overflow-hidden border border-border flex flex-col max-h-[92vh]">
        <div className="bg-slate-900 dark:bg-slate-950 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-border">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-success/20 text-success border border-success/30">
                {session?.webrtc_provider ? String(session.webrtc_provider).toUpperCase() : 'WEBRTC'}
              </span>
              {session?.room_name && (
                <span className="text-xs font-mono text-white/75">Room: {session.room_name}</span>
              )}
            </div>
            <h3 className="text-lg font-extrabold mt-1">Built-In NRI Live Video Tour Room</h3>
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-xs text-white/85 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={consent}
                disabled={savingConsent}
                onChange={(e) => handleConsentToggle(e.target.checked)}
                className="rounded border-white/30 text-success focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <span>Recording Consent ({savingConsent ? 'Saving...' : consent ? 'Granted' : 'Off'})</span>
            </label>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Close
            </button>
          </div>
        </div>

        <div className="p-4 bg-black flex-1 min-h-[420px] flex flex-col">
          {loading ? (
            <div className="flex-1 flex items-center justify-center text-white/80 text-sm">
              Provisioning encrypted WebRTC video room &amp; signing join token...
            </div>
          ) : error ? (
            <div className="flex-1 flex flex-col items-center justify-center text-destructive text-sm gap-2">
              <span>{error}</span>
            </div>
          ) : session?.embed_url ? (
            <iframe
              title="NRI Live Video Tour Room"
              src={session.embed_url}
              allow="camera; microphone; fullscreen; display-capture; autoplay"
              className="w-full flex-1 min-h-[420px] rounded-2xl border border-white/15 bg-black"
            />
          ) : (
            <div className="flex-1 flex items-center justify-center text-white/80 text-sm">
              No embed URL returned by room provider.
            </div>
          )}
        </div>

        <div className="px-6 py-3 bg-muted/40 border-t border-border flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>
            Schedule Code: <strong className="text-foreground">{session?.schedule_code || `#${visitId}`}</strong>
            {session?.ws_url ? ` • LiveKit WS: ${session.ws_url}` : ''}
          </span>
          {session?.external_meeting_link && (
            <a
              href={session.external_meeting_link}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-primary hover:underline rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Open External Fallback Link →
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
