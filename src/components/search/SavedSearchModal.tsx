import React, { useState } from 'react';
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
      const res = await fetch('/api/v1/search/saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-gray-100 p-6 space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-xl">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-gray-900">Save Search & Price Alerts</h3>
              <p className="text-xs text-gray-500">Get notified when new listings match or prices drop</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 p-1 rounded-full transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {success ? (
          <div className="text-center py-6 space-y-3">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <Check className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-gray-900 text-sm">Search Alert Activated!</h4>
            <p className="text-xs text-gray-500">You will receive instant alerts for matches and price drops.</p>
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-4">
            {errorMsg && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-1">
                Alert Name
              </label>
              <input
                type="text"
                required
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                placeholder="e.g. 2 & 3 BHK under 1.5 Cr in Whitefield"
                className="w-full p-2.5 border rounded-xl text-xs font-semibold focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-2">
                Notification Channels
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => toggleChannel('push')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                    channels.push
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-gray-200 text-gray-400'
                  }`}
                >
                  <Bell className="w-4 h-4" /> Push App
                </button>
                <button
                  type="button"
                  onClick={() => toggleChannel('whatsapp')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                    channels.whatsapp
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                      : 'border-gray-200 text-gray-400'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" /> WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => toggleChannel('email')}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition ${
                    channels.email
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 text-gray-400'
                  }`}
                >
                  <Mail className="w-4 h-4" /> Email
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-2">
                Alert Frequency
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFrequency('INSTANT')}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition ${
                    frequency === 'INSTANT'
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-gray-200 text-gray-600'
                  }`}
                >
                  ⚡ Instant Notification
                </button>
                <button
                  type="button"
                  onClick={() => setFrequency('DAILY_DIGEST')}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition ${
                    frequency === 'DAILY_DIGEST'
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-gray-200 text-gray-600'
                  }`}
                >
                  📅 Daily Digest (8 PM)
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition shadow-md disabled:opacity-50"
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
