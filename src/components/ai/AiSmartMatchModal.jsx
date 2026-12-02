import React, { useState, useEffect } from 'react';
import { LuSparkles, LuSearch, LuX, LuArrowRight, LuMic } from 'react-icons/lu';
import { useRouter } from 'next/router';
import { getApiBaseUrl } from '@/utils/apiBase';

/**
 * Next-Gen Conversational Real Estate Assistant ("Square29 AI Semantic Copilot")
 * Natural language & Hinglish voice/text semantic property search powered by vector embeddings.
 */
export default function AiSmartMatchModal({
    isOpen: propIsOpen,
    onClose: propOnClose,
    showTrigger = true,
} = {}) {
    const [internalIsOpen, setInternalIsOpen] = useState(false);
    const isControlled = propIsOpen !== undefined;
    const isModalOpen = isControlled ? propIsOpen : internalIsOpen;

    const handleClose = () => {
        if (isControlled) {
            propOnClose?.();
        } else {
            setInternalIsOpen(false);
        }
    };

    const handleOpen = () => {
        setInternalIsOpen(true);
    };

    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [listening, setListening] = useState(false);
    const [results, setResults] = useState(null);
    const [errorMsg, setErrorMsg] = useState('');
    const router = useRouter();

    const samplePrompts = [
        "3 BHK house in Rajkot under 60 lakh with parking",
        "Luxury 4 BHK villa with garden and pool",
        "2 BHK flat for rent near SG Highway under 25000",
        "Commercial office space in Ahmedabad near Metro",
    ];

    const handleSearch = (searchQuery) => {
        const q = (searchQuery || query || '').trim();
        if (!q) return;
        setQuery(q);
        setLoading(true);
        setErrorMsg('');

        fetch(`${getApiBaseUrl()}/v1/ai/copilot/search`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ q, limit: 6 }),
        })
            .then(async (res) => {
                const json = await res.json().catch(() => null);
                if (!res.ok || !json || json.error) {
                    throw new Error(json?.message || `Search request failed (${res.status})`);
                }
                setResults(json);
            })
            .catch((err) => {
                setErrorMsg(err?.message || 'Unable to reach AI Smart Search. Please try again.');
            })
            .finally(() => setLoading(false));
    };

    const handleVoiceInput = () => {
        if (typeof window === 'undefined') return;
        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRec) return;
        try {
            const recognition = new SpeechRec();
            recognition.lang = 'en-IN';
            recognition.interimResults = false;
            setListening(true);
            recognition.onresult = (event) => {
                const spoken = event?.results?.[0]?.[0]?.transcript || '';
                if (spoken) {
                    setQuery(spoken);
                    handleSearch(spoken);
                }
            };
            recognition.onerror = () => setListening(false);
            recognition.onend = () => setListening(false);
            recognition.start();
        } catch {
            setListening(false);
        }
    };

    const [supportsVoice, setSupportsVoice] = useState(false);

    useEffect(() => {
        setSupportsVoice(Boolean(window.SpeechRecognition || window.webkitSpeechRecognition));
    }, []);

    return (
        <>
            {/* Floating AI Match Button (Only rendered when standalone/uncontrolled) */}
            {showTrigger && !isControlled && (
                <button
                    onClick={handleOpen}
                    className="fixed bottom-20 right-6 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all"
                >
                    <LuSparkles className="text-base animate-pulse" />
                    <span>AI Smart Search</span>
                </button>
            )}

            {/* AI Assistant Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl relative border border-gray-100 max-h-[90vh] flex flex-col">
                        <button
                            onClick={handleClose}
                            className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 w-8 h-8 rounded-full flex items-center justify-center bg-gray-50"
                        >
                            <LuX className="text-lg" />
                        </button>

                        <div className="flex items-center gap-2.5 mb-2">
                            <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg">
                                <LuSparkles />
                            </span>
                            <h3 className="text-xl font-bold text-gray-900 tracking-tight">
                                Square29 AI Smart Match
                            </h3>
                        </div>
                        <p className="text-xs text-gray-500 mb-5">
                            Search naturally in plain English (e.g. budget, locality, bedrooms, amenities).
                        </p>

                        {/* Search Input */}
                        <div className="relative mb-4">
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                placeholder="e.g. 3 BHK vastu east facing in Ahmedabad under 60 lakh..."
                                className="w-full bg-gray-50 border border-gray-200 rounded-2xl pl-11 pr-36 py-3.5 text-sm font-medium text-gray-800 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
                            />
                            <LuSearch className="absolute left-4 top-4 text-gray-400 text-lg" />
                            <div className="absolute right-2 top-2 flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={handleVoiceInput}
                                    disabled={!supportsVoice}
                                    title={supportsVoice ? 'Voice Search (Hinglish/English)' : 'Voice input unsupported in this browser'}
                                    className={`p-2 rounded-xl border text-xs transition-all disabled:opacity-40 ${
                                        listening
                                            ? 'bg-rose-500 text-white border-rose-500 animate-pulse'
                                            : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-100'
                                    }`}
                                >
                                    <LuMic className="text-base" />
                                </button>
                                <button
                                    onClick={() => handleSearch()}
                                    disabled={loading}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all disabled:opacity-50"
                                >
                                    {loading ? 'Thinking...' : 'Match'}
                                </button>
                            </div>
                        </div>

                        {/* Sample Prompt Pills */}
                        {!results && (
                            <div className="space-y-2 mb-4">
                                <span className="text-xs font-semibold text-gray-400">Try asking:</span>
                                <div className="flex flex-wrap gap-2">
                                    {samplePrompts.map((p, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => handleSearch(p)}
                                            className="text-xs bg-gray-50 hover:bg-blue-50 hover:text-blue-600 border border-gray-200/60 rounded-xl px-3 py-1.5 text-gray-600 font-medium transition-all text-left"
                                        >
                                            &ldquo;{p}&rdquo;
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Results View */}
                        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                            {errorMsg && (
                                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                                    {errorMsg}
                                </div>
                            )}
                            {results && results.results && (
                                <div className="space-y-3">
                                    {results.copilot_summary && (
                                        <div className="p-3 rounded-xl bg-blue-50 border border-blue-100 text-xs text-blue-900 font-medium flex flex-wrap justify-between gap-2">
                                            <span>{results.copilot_summary}</span>
                                            {results.embedding_provider && (
                                                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white border border-blue-200">
                                                    {results.embedding_provider}
                                                </span>
                                            )}
                                        </div>
                                    )}
                                    <div className="flex justify-between items-center text-xs font-semibold text-gray-500 px-1">
                                        <span>Found {results.results.length} Semantic Matches</span>
                                        {results.parsed_intent?.city && <span>City: {results.parsed_intent.city}</span>}
                                    </div>
                                    {results.results.map((entry, idx) => {
                                        const prop = entry.property || entry;
                                        const scorePct = entry.semantic_score !== undefined
                                            ? Math.round(Number(entry.semantic_score) * 100)
                                            : (entry.ai_match_score || 85);
                                        const reasons = entry.why_matched || entry.ai_match_reasons || [];
                                        return (
                                            <div
                                                key={prop.id || idx}
                                                onClick={() => {
                                                    setIsOpen(false);
                                                    if (prop.slug_id) {
                                                        router.push(`/property-details/${prop.slug_id}`);
                                                    } else if (prop.id) {
                                                        router.push(`/property-details/${prop.id}`);
                                                    }
                                                }}
                                                className="p-4 rounded-2xl border border-gray-100 hover:border-blue-200 bg-white hover:bg-blue-50/20 cursor-pointer transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 shadow-xs"
                                            >
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                                                            {scorePct}% Semantic Match
                                                        </span>
                                                        <h4 className="text-sm font-bold text-gray-900 line-clamp-1">
                                                            {prop.title}
                                                        </h4>
                                                    </div>
                                                    <p className="text-xs text-gray-500 mt-1 line-clamp-1">
                                                        {prop.city} • {Array.isArray(reasons) ? reasons.join(' • ') : ''}
                                                    </p>
                                                </div>
                                                <div className="flex items-center gap-3 shrink-0">
                                                    <span className="text-sm font-extrabold text-blue-600">
                                                        ₹{Number(prop.price || 0).toLocaleString('en-IN')}
                                                    </span>
                                                    <span className="w-7 h-7 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
                                                        <LuArrowRight className="text-sm" />
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                    {Array.isArray(results.follow_up_prompts) && results.follow_up_prompts.length > 0 && (
                                        <div className="flex flex-wrap gap-2 pt-2">
                                            {results.follow_up_prompts.map((fp, fIdx) => (
                                                <button
                                                    key={fIdx}
                                                    type="button"
                                                    onClick={() => handleSearch(fp)}
                                                    className="text-[11px] px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 text-slate-700 font-medium"
                                                >
                                                    {fp}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

