'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getApiBaseUrl } from '@/utils/apiBase';
import { useIntelligenceConfig } from '@/hooks/useIntelligenceConfig';
import AiLegalAuditorModal from '../legal/AiLegalAuditorModal';
import NegotiationOfferRoomModal from '../negotiation/NegotiationOfferRoomModal';
import PropertyMarketingKitModal from '../marketing/PropertyMarketingKitModal';

export default function PropertyProptechActionBar({
  propertyId,
  askingPrice,
  latitude,
  longitude,
  propertyTitle = '',
}) {
  const [verifiedGeoCount, setVerifiedGeoCount] = useState(0);
  const [showNegotiation, setShowNegotiation] = useState(false);
  const [showLegalModal, setShowLegalModal] = useState(false);
  const [showMarketingKit, setShowMarketingKit] = useState(false);
  const { config } = useIntelligenceConfig();

  useEffect(() => {
    if (!propertyId) return;
    let active = true;
    fetch(`${getApiBaseUrl()}/v1/trust/geo-media/properties/${propertyId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json || json.error || !Array.isArray(json.media)) return;
        const verified = json.media.filter((m) => m.verification_status === 'VERIFIED_ON_SITE').length;
        setVerifiedGeoCount(verified);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [propertyId]);

  if (!propertyId) return null;

  const queryParams = new URLSearchParams({
    property_id: String(propertyId),
    ...(askingPrice ? { price: String(askingPrice) } : {}),
    ...(latitude ? { lat: String(latitude) } : {}),
    ...(longitude ? { lng: String(longitude) } : {}),
  }).toString();

  const hubBase = (config?.proptech_fintech_hub_url || '').replace(/\/+$/, '');
  const fintechHref = `${hubBase}/ai-fintech-hub?tab=fintech&${queryParams}`;
  const proptechHref = `${hubBase}/global-proptech-lab?tab=sun_iot&${queryParams}`;

  return (
    <div className="my-6 rounded-2xl border border-border bg-card p-5 shadow-card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 bg-indigo-500/15 px-2.5 py-0.5 rounded-full border border-indigo-500/25">
            Live PropTech Suite
          </span>
          <h4 className="text-base font-extrabold text-foreground mt-1.5">
            Deal Protection, Negotiation &amp; On-Site Verification
          </h4>
        </div>
        {verifiedGeoCount > 0 && (
          <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
            GPS Geo-Verified Media: {verifiedGeoCount} On-Site
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-2.5 text-xs">
        <button
          type="button"
          onClick={() => setShowNegotiation((prev) => !prev)}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-soft-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {showNegotiation ? 'Hide Offer Room' : 'Negotiate Offer Live'}
        </button>
        <button
          type="button"
          onClick={() => setShowLegalModal(true)}
          className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-soft-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          AI Legal Audit
        </button>
        {/^https?:\/\//i.test(fintechHref) ? (
          <a
            href={fintechHref}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-soft-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            90s Pre-Approval &amp; 1% TDS
          </a>
        ) : (
          <Link
            href={fintechHref}
            className="px-4 py-2 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-soft-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            90s Pre-Approval &amp; 1% TDS
          </Link>
        )}
        {/^https?:\/\//i.test(proptechHref) ? (
          <a
            href={proptechHref}
            target="_blank"
            rel="noreferrer"
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-soft-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Sunlight, Vastu &amp; Smart Tour
          </a>
        ) : (
          <Link
            href={proptechHref}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold shadow-soft-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Sunlight, Vastu &amp; Smart Tour
          </Link>
        )}
        <button
          type="button"
          onClick={() => setShowMarketingKit(true)}
          className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold shadow-soft-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Marketing Kit Studio
        </button>
      </div>

      {showNegotiation && (
        <div className="pt-3 border-t border-border">
          <NegotiationOfferRoomModal
            askingPrice={Number(askingPrice || 5000000)}
            embedded
          />
        </div>
      )}

      <AiLegalAuditorModal
        isOpen={showLegalModal}
        onClose={() => setShowLegalModal(false)}
      />

      <PropertyMarketingKitModal
        isOpen={showMarketingKit}
        onClose={() => setShowMarketingKit(false)}
        propertyId={propertyId}
        propertyTitle={propertyTitle}
        price={askingPrice ? String(askingPrice) : undefined}
      />
      {propertyTitle && <span className="sr-only">{propertyTitle}</span>}
    </div>
  );
}
