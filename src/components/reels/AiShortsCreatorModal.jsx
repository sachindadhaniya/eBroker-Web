import React, { useState } from "react";
import { useTranslation } from "@/components/context/TranslationContext";
import { generateAiReelFromPropertyApi } from "@/api/apiRoutes";
import { useAccessibleDialog } from "@/hooks/useAccessibleDialog";
import { CheckCircle2, Film, Sparkles, X } from "lucide-react";

export default function AiShortsCreatorModal({ isOpen, onClose, property }) {
  const dialogRef = useAccessibleDialog(isOpen && Boolean(property), onClose);
  const rawT = useTranslation();
  const t = (label) => (typeof rawT === "function" ? rawT(label) : label);

  const [durationSeconds, setDurationSeconds] = useState(30);
  const [videoUrl, setVideoUrl] = useState("");
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  if (!isOpen || !property) return null;

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    setError(null);
    setResult(null);
    try {
      const res = await generateAiReelFromPropertyApi({
        property_id: property.id,
        duration_seconds: Number(durationSeconds),
        video_url: videoUrl.trim() || undefined,
      });
      if (res && !res.error) {
        setResult(res);
      } else {
        setError(res?.message || t("Unable to generate AI Property Short."));
      }
    } catch (err) {
      setError(err?.message || t("Failed to generate AI Property Short."));
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-shorts-creator-modal-title"
        className="bg-card border border-border w-full max-w-lg rounded-2xl shadow-2xl p-6 text-card-foreground space-y-4"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <Film className="w-5 h-5 text-primary" />
            <div>
              <h3 id="ai-shorts-creator-modal-title" className="text-base font-bold text-foreground">
                {t("AI Property Shorts Creator")}
              </h3>
              <p className="text-[11px] text-muted-foreground line-clamp-1">
                {property.title || property.translated_title}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label={t("Close")}
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {result ? (
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {t("AI Property Short generated & published to Vertical Reels!")}
            </div>
            {result.script && (
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <span className="font-bold text-slate-900 block">{t("Generated AI Script")}</span>
                <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {result.script}
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-indigo-600 text-white font-bold"
            >
              {t("Done")}
            </button>
          </div>
        ) : (
          <form onSubmit={handleGenerate} className="space-y-3 text-xs">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                {t("Short Duration (Seconds)")}
              </label>
              <select
                value={durationSeconds}
                onChange={(e) => setDurationSeconds(Number(e.target.value))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
              >
                <option value={15}>15 Seconds</option>
                <option value={30}>30 Seconds</option>
                <option value={60}>60 Seconds</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-600 font-semibold mb-1">
                {t("Optional Video Clip URL")}
              </label>
              <input
                type="url"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-900"
              />
            </div>

            <button
              type="submit"
              disabled={generating}
              className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold disabled:opacity-60 inline-flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              {generating ? t("Generating...") : t("Generate AI Short")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
