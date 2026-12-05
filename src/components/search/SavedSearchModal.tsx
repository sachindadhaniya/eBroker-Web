import React, { useState } from 'react';
import { store } from '@/redux/store';
import { X, Bell, ShieldCheck, Mail, MessageSquare, Check, Sparkles } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  currentFilters: Record<string, any>;
  onSavedSuccess?: (savedData: any) => void;
}

export const SavedSearchModal: React.FC<Props> = ({
  isOpen,
  onClose,
  currentFilters,
  onSavedSuccess,
}) => {
  const [searchName, setSearchName] = useState<string>(
    `${currentFilters.city || 'India'} ${currentFilters.bhk ? currentFilters.bhk + ' BHK' : 'Properties'} Alert`
  );
  const [channels, setChannels] = useState<{ push: boolean; email: boolean; whatsapp: boolean }>({
    push: true,
    email: true,
    whatsapp: true,
  });
  const [frequency, setFrequency] = useState<string>('INSTANT');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const toggleChannel = (key: 'push' | 'email' | 'whatsapp') => {
    setChannels((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    const activeChannels = Object.entries(channels)
      .filter(([_, active]) => active)
      .map(([k]) => k);

    if (activeChannels.length === 0) {
      setErrorMsg('Please select at least one notification channel.');
      setIsSubmitting(false);
      return;
    }

    try {
      const token = store.getState()?.User?.jwtToken;
      const res = await fetch('/api/v1/search/saved', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          search_name: searchName,
          vertical: currentFilters.vertical || 'BUY',
          criteria: currentFilters,
          notification_channels: activeChannels,
          frequency: frequency,
        }),
      });

      const json = await res.json();
      if (!res.ok || json.error) {
        throw new Error(json.message || 'Failed to save search.');
      }

      setSuccess(true);
      if (onSavedSuccess) onSavedSuccess(json.data);
      setTimeout(() => {
        onClose();
        setSuccess(false);
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="bg-card text-card-foreground rounded-2xl max-w-md w-full overflow-hidden shadow-soft-lg border border-border p-6 space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-primary/10 text-primary rounded-xl">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-foreground">Save Search & Price Alerts</h3>
              <p className="text-xs text-muted-foreground">Get notified when new listings match or prices drop</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground hover:bg-muted p-1.5 rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {success ? (
          <div className="text-center py-6 space-y-3">
            <div className="w-12 h-12 bg-success-soft text-success rounded-full flex items-center justify-center mx-auto">
              <Check className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-foreground text-sm">Search Alert Activated!</h4>
            <p className="text-xs text-muted-foreground">You will receive instant alerts for matches and price drops.</p>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            {errorMsg && (
              <div className="p-2.5 bg-danger-soft border border-destructive/30 text-destructive text-xs rounded-xl">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-foreground block mb-1.5">
                Alert Name
              </label>
              <input
                type="text"
                required
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                placeholder="e.g. 2 & 3 BHK under 1.5 Cr in Whitefield"
                className="w-full p-2.5 bg-muted/50 border border-input text-foreground placeholder:text-muted-foreground rounded-xl text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground block mb-2">
                Notification Channels
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => toggleChannel('push')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    channels.push
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border text-muted-foreground hover:bg-muted'
                  }`}
                >
                  <Bell className="w-4 h-4" /> Push App
                </button>
                <button
                  type="button"
                  onClick={() => toggleChannel('whatsapp')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    channels.whatsapp
                      ? 'border-success bg-success-soft text-success'
                      : 'border-border text-muted-foreground hover:bg-muted'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" /> WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => toggleChannel('email')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    channels.email
                      ? 'border-info bg-info-soft text-info'
                      : 'border-border text-muted-foreground hover:bg-muted'
                  }`}
                >
                  <Mail className="w-4 h-4" /> Email
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground block mb-2">
                Alert Frequency
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFrequency('INSTANT')}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    frequency === 'INSTANT'
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border text-muted-foreground hover:bg-muted'
                  }`}
                >
                  ⚡ Instant Notification
                </button>
                <button
                  type="button"
                  onClick={() => setFrequency('DAILY_DIGEST')}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    frequency === 'DAILY_DIGEST'
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border text-muted-foreground hover:bg-muted'
                  }`}
                >
                  📅 Daily Digest (8 PM)
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl text-xs transition shadow-soft-sm disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {isSubmitting ? 'Saving...' : 'Set Active Alert'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default SavedSearchModal;
