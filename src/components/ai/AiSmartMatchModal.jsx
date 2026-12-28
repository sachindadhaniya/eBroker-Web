import React, { useState, useEffect } from 'react';
import { LuSparkles, LuSearch, LuX, LuArrowRight, LuMic } from 'react-icons/lu';
import { useRouter } from 'next/router';
import { getApiBaseUrl } from '@/utils/apiBase';
import { useAccessibleDialog } from '@/hooks/useAccessibleDialog';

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

    const dialogRef = useAccessibleDialog(isModalOpen, handleClose);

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
                    className="fixed bottom-20 end-6 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-primary to-indigo-600 text-primary-foreground font-bold text-xs shadow-card hover:shadow-xl hover:scale-105 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <LuSparkles className="text-base animate-pulse" />
                    <span>AI Smart Search</span>
                </button>
            )}

            {/* AI Assistant Modal */}
            {isModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) handleClose();
                    }}
                >
                    <div
                        ref={dialogRef}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="ai-smart-match-modal-title"
                        className="bg-card text-card-foreground rounded-2xl p-6 sm:p-8 max-w-2xl w-full shadow-card relative border border-border max-h-[90vh] flex flex-col"
                    >
                        <div className="flex items-start justify-between gap-3 mb-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <span className="w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center text-lg shrink-0">
                                    <LuSparkles />
                                </span>
                                <h3 id="ai-smart-match-modal-title" className="text-lg sm:text-xl font-bold text-foreground tracking-tight truncate">
                                    Square29 AI Smart Match
                                </h3>
                            </div>
                            <button
                                onClick={handleClose}
                                aria-label="Close"
                                className="shrink-0 text-muted-foreground hover:text-foreground w-8 h-8 rounded-xl flex items-center justify-center bg-muted hover:bg-muted/80 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <LuX className="text-lg" />
                            </button>
                        </div>
                        <p className="text-xs text-muted-foreground mb-5">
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
                                className="w-full bg-background border border-input rounded-xl ps-11 pe-36 py-3.5 text-sm font-medium text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all"
                            />
                            <LuSearch className="absolute start-4 top-4 text-muted-foreground text-lg" />
                            <div className="absolute end-2 top-2 flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={handleVoiceInput}
                                    disabled={!supportsVoice}
                                    title={supportsVoice ? 'Voice Search (Hinglish/English)' : 'Voice input unsupported in this browser'}
                                    className={`p-2 rounded-xl border text-xs transition-all disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                        listening
                                            ? 'bg-destructive text-destructive-foreground border-destructive animate-pulse'
                                            : 'bg-card text-muted-foreground border-border hover:bg-muted hover:text-foreground'
                                    }`}
                                >
                                    <LuMic className="text-base" />
                                </button>
                                <button
                                    onClick={() => handleSearch()}
                                    disabled={loading}
                                    className="px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl text-xs font-semibold shadow-xs transition-all disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    {loading ? 'Thinking...' : 'Match'}
                                </button>
                            </div>
                        </div>

                        {/* Sample Prompt Pills */}
                        {!results && (
                            <div className="space-y-2 mb-4">
                                <span className="text-xs font-semibold text-muted-foreground">Try asking:</span>
                                <div className="flex flex-wrap gap-2">
                                    {samplePrompts.map((p, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => handleSearch(p)}
                                            className="text-xs bg-muted/50 hover:bg-primary/10 hover:text-primary border border-border rounded-xl px-3 py-1.5 text-muted-foreground font-medium transition-all text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        >
                                            &ldquo;{p}&rdquo;
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Results View */}
                        <div className="flex-1 overflow-y-auto space-y-3 pe-1">
                            {errorMsg && (
                                <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-xs text-destructive font-medium">
                                    {errorMsg}
                                </div>
                            )}
                            {results && results.results && (
                                <div className="space-y-3">
                                    {results.copilot_summary && (
                                        <div className="p-3 rounded-xl bg-primary/10 border border-primary/20 text-xs text-foreground font-medium">
                                            <span>{results.copilot_summary}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between items-center text-xs font-semibold text-muted-foreground px-1">
                                        <span>Found {results.results.length} Semantic Matches</span>
                                        {results.parsed_intent?.city && <span>City: {results.parsed_intent.city}</span>}
                                    </div>
                                    {results.results.length === 0 ? (
                                        <div className="p-6 text-center rounded-2xl border border-dashed border-border text-xs text-muted-foreground">
                                            No matching properties found. Try broadening your city, budget, or property type.
                                        </div>
                                    ) : results.results.map((entry, idx) => {
                                        const prop = entry.property || entry;
                                        const scorePct = entry.semantic_score !== undefined
                                            ? Math.round(Number(entry.semantic_score) * 100)
                                            : (entry.ai_match_score || 85);
                                        const reasons = entry.why_matched || entry.ai_match_reasons || [];
                                        const numericPrice = Number(prop.price || 0);
                                        const displayPrice = prop.formatted_price
                                            ? prop.formatted_price
                                            : numericPrice > 1
                                                ? `₹${numericPrice.toLocaleString('en-IN')}`
                                                : 'Price on Request';
                                        return (
                                            <div
                                                key={prop.id || idx}
                                                onClick={() => {
                                                    handleClose();
                                                    if (prop.slug_id) {
                                                        router.push(`/property-details/${prop.slug_id}`);
                                                    } else if (prop.id) {
                                                        router.push(`/property-details/${prop.id}`);
                                                    }
                                                }}
                                                className="p-4 rounded-2xl border border-border hover:border-primary/40 bg-card hover:bg-muted/40 cursor-pointer transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 shadow-xs"
                                            >
                                                <div className="flex-1 min-w-0 w-full">
                                                    <div className="flex flex-col gap-1.5 min-w-0">
                                                        <span className="self-start shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                                                            {scorePct}% Semantic Match
                                                        </span>
                                                        <h4 className="text-sm font-bold text-foreground line-clamp-2 break-words">
                                                            {prop.title}
                                                        </h4>
                                                    </div>
                                                    <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                                                        {[prop.city, ...(Array.isArray(reasons) ? reasons : [])].filter(Boolean).join(' • ')}
                                                    </p>
                                                </div>
                                                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 w-full sm:w-auto pt-1 sm:pt-0 border-t sm:border-t-0 border-border/50">
                                                    <span className="text-sm font-extrabold text-primary">
                                                        {displayPrice}
                                                    </span>
                                                    <span className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-muted-foreground">
                                                        <LuArrowRight className="text-sm rtl:rotate-180" />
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
                                                    className="text-[11px] px-2.5 py-1 rounded-xl bg-muted hover:bg-primary/10 hover:text-primary text-foreground font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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

