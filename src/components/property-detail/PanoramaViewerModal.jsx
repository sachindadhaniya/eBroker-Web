"use client";
import React, { useEffect, useState } from "react";
import { X, Globe, RotateCw, Maximize2, Compass } from "lucide-react";
import { useAccessibleDialog } from "@/hooks/useAccessibleDialog";

export default function PanoramaViewerModal({ isOpen, onClose, panoramaUrl, title }) {
  const dialogRef = useAccessibleDialog(isOpen, onClose);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!isOpen || !panoramaUrl) return;

    let viewerInstance = null;
    const timer = setTimeout(() => {
      if (window.pannellum) {
        try {
          viewerInstance = window.pannellum.viewer("panorama-modal-container", {
            type: "equirectangular",
            panorama: panoramaUrl,
            autoLoad: true,
            compass: true,
            showControls: true,
            hfov: 110,
          });
          setLoading(false);
        } catch (e) {
          console.error("Pannellum initialization error:", e);
          setError(true);
          setLoading(false);
        }
      } else {
        // Fallback if pannellum script is not loaded or iframe is preferred
        setError(true);
        setLoading(false);
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      if (viewerInstance && typeof viewerInstance.destroy === "function") {
        try {
          viewerInstance.destroy();
        } catch (e) {}
      }
    };
  }, [isOpen, panoramaUrl]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="panorama-viewer-modal-title"
        className="relative w-full max-w-5xl h-[80vh] bg-neutral-900 rounded-2xl overflow-hidden shadow-2xl flex flex-col border border-neutral-700"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-neutral-900 border-b border-neutral-800 text-white">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-primary/20 text-primary rounded-xl">
              <Globe className="w-5 h-5 animate-spin-slow" />
            </div>
            <div>
              <h3 id="panorama-viewer-modal-title" className="text-lg font-bold">{title || "360° Virtual Tour & Room Walkthrough"}</h3>
              <p className="text-xs text-neutral-400">Drag to look around, scroll to zoom in/out</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Viewer Body */}
        <div className="relative flex-1 w-full h-full bg-black flex items-center justify-center">
          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-950 text-white z-10 space-y-3">
              <RotateCw className="w-8 h-8 animate-spin text-emerald-400" />
              <p className="text-sm font-medium">Loading 360° Panorama...</p>
            </div>
          )}

          {error || (!window.pannellum && !loading) ? (
            <div className="w-full h-full">
              <iframe
                src={panoramaUrl}
                title="360 Virtual Tour"
                className="w-full h-full border-0"
                allowFullScreen
                loading="lazy"
              />
            </div>
          ) : (
            <div id="panorama-modal-container" className="w-full h-full" />
          )}
        </div>

        {/* Footer info */}
        <div className="px-6 py-3 bg-neutral-900 border-t border-neutral-800 text-xs text-neutral-400 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-emerald-400" /> Immersive Spatial Walkthrough
          </span>
          <button
            onClick={() => {
              if (document.fullscreenElement) {
                document.exitFullscreen();
              } else {
                document.documentElement.requestFullscreen?.();
              }
            }}
            className="flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 transition font-medium"
          >
            <Maximize2 className="w-4 h-4" /> Toggle Fullscreen
          </button>
        </div>
      </div>
    </div>
  );
}
