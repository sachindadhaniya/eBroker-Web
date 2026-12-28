import React from 'react';
import Image from 'next/image';

/**
 * AntiScrapeImageWrapper
 * Protects property media across eBroker web application:
 * 1. Blocks right-click context menu (Save image as...)
 * 2. Blocks drag-and-drop image extraction
 * 3. Transparent protection shield overlay blocking direct inspect-element selection
 * 4. Multi-tier anti-tamper watermark:
 *    - Faint repeating diagonal anti-scrape grid
 *    - Dynamic Builder / Agency Verified badge & RERA registration stamp
 */
export default function AntiScrapeImageWrapper({
  src,
  alt = 'Property Photo',
  className = '',
  imageClassName = '',
  brandingText = 'Square29 Verified Listing',
  reraNumber = null,
  showDiagonalWatermark = true,
  aspectRatio = 'aspect-[16/10]',
}) {
  return (
    <div
      className={`relative overflow-hidden select-none group ${aspectRatio} ${className}`}
      onContextMenu={(e) => {
        e.preventDefault();
        return false;
      }}
      onDragStart={(e) => {
        e.preventDefault();
        return false;
      }}
      style={{
        WebkitUserSelect: 'none',
        msUserSelect: 'none',
        userSelect: 'none',
      }}
    >
      {/* 1. Underlying Media Image */}
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized
        draggable={false}
        className={`object-cover pointer-events-none transition-transform duration-500 group-hover:scale-105 ${imageClassName}`}
      />

      {/* 2. Transparent Protection Overlay Shield */}
      <div
        className="absolute inset-0 bg-transparent z-10 cursor-pointer"
        aria-hidden="true"
        onContextMenu={(e) => e.preventDefault()}
      />

      {/* 3. Repeating Faint Diagonal Anti-Scrape Watermark Pattern */}
      {showDiagonalWatermark && (
        <div
          className="absolute inset-0 pointer-events-none z-20 opacity-20 flex flex-wrap items-center justify-around gap-12 overflow-hidden rotate-[-25deg] scale-125"
          style={{ mixBlendMode: 'overlay' }}
          aria-hidden="true"
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <span
              key={i}
              className="text-white text-xs font-black uppercase tracking-widest drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] whitespace-nowrap"
            >
              {`${process.env.NEXT_PUBLIC_APP_NAME || "Protected"} • anti-scrape protected`}
            </span>
          ))}
        </div>
      )}

      {/* 4. Bottom Verified Shield & RERA Stamp */}
      <div className="absolute bottom-2.5 end-2.5 z-30 pointer-events-none">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-black/75 backdrop-blur-md border border-white/15 shadow-soft-md text-[11px] font-semibold text-white tracking-wide">
          <svg
            className="w-3.5 h-3.5 text-success shrink-0"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
          <span className="truncate max-w-[180px]">{brandingText}</span>
          {reraNumber && (
            <span className="hidden sm:inline text-white/75 border-s border-white/20 ps-1.5 text-[10px]">
              RERA: {reraNumber}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
