'use client';

import React, { useEffect, useState } from 'react';
import { getApiBaseUrl } from '@/utils/apiBase';

export default function GlobalComplianceAndWhiteLabelPanel() {
  const [packs, setPacks] = useState([]);
  const [countryCode, setCountryCode] = useState('IN');
  const [price, setPrice] = useState('10000000');
  const [isForeignBuyer, setIsForeignBuyer] = useState(false);
  const [calcResult, setCalcResult] = useState(null);

  const [brandName, setBrandName] = useState('Skyline Global Realty');
  const [tenantSlug, setTenantSlug] = useState('skyline-global');
  const [customDomain, setCustomDomain] = useState('portal.skylineglobal.example');
  const [primaryColor, setPrimaryColor] = useState('#0453fb');
  const [tenantRes, setTenantRes] = useState(null);

  useEffect(() => {
    fetch(`${getApiBaseUrl()}/v1/global/compliance/packs`)
      .then((res) => res.json())
      .then((json) => {
        if (!json.error && Array.isArray(json.packs)) setPacks(json.packs);
      })
      .catch(() => {});
  }, []);

  const handleCalculateClosing = async (e) => {
    e.preventDefault();
    const res = await fetch(`${getApiBaseUrl()}/v1/global/compliance/calculate-closing-costs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        country_code: countryCode,
        property_price: Number(price),
        is_foreign_buyer: isForeignBuyer,
      }),
    });
    const json = await res.json();
    if (!json.error && json.calculation) setCalcResult(json.calculation);
  };

  const handleProvisionTenant = async (e) => {
    e.preventDefault();
    const res = await fetch(`${getApiBaseUrl()}/v1/whitelabel/tenants`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        brand_name: brandName,
        tenant_slug: tenantSlug,
        custom_domain: customDomain,
        country_code: countryCode,
        primary_color: primaryColor,
      }),
    });
    const json = await res.json();
    if (!json.error && json.tenant) setTenantRes(json.tenant);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-start">
      <div className="bg-card text-card-foreground rounded-2xl border border-border shadow-card p-6 space-y-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-info bg-info-soft px-2.5 py-1 rounded-full border border-info/20">
            Global Country Compliance Packs ({packs.length || 5} Active)
          </span>
          <h3 className="text-lg font-extrabold text-foreground mt-1.5">Cross-Border Tax, Duty &amp; Disclosure Calculator</h3>
        </div>

        <form onSubmit={handleCalculateClosing} className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <label className="font-bold text-foreground">Country Jurisdiction</label>
            <select value={countryCode} onChange={(e) => setCountryCode(e.target.value)} className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="IN">India (IN • INR)</option>
              <option value="AE">UAE Dubai (AE • AED)</option>
              <option value="US">United States (US • USD)</option>
              <option value="GB">United Kingdom (GB • GBP)</option>
              <option value="SG">Singapore (SG • SGD)</option>
            </select>
          </div>
          <div>
            <label className="font-bold text-foreground">Property Price</label>
            <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <label className="col-span-2 flex items-center gap-2 font-bold text-foreground cursor-pointer">
            <input type="checkbox" checked={isForeignBuyer} onChange={(e) => setIsForeignBuyer(e.target.checked)} className="accent-primary rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            Foreign / Non-Resident Buyer (applies ABSD / Surcharge rules)
          </label>
          <div className="col-span-2">
            <button type="submit" className="px-5 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl shadow-soft-xs hover:bg-primary/90 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              Compute Closing Taxes &amp; Statutory Disclosures
            </button>
          </div>
        </form>

        {calcResult && (
          <div className="p-3.5 rounded-xl bg-info-soft border border-info/25 text-xs space-y-1.5 text-foreground">
            <div className="font-bold text-info">{calcResult.country_name} • Authority: {calcResult.regulatory_authority}</div>
            <div>
              Total Closing Taxes: <strong>{calcResult.currency_symbol} {Number(calcResult.total_closing_taxes).toLocaleString()}</strong>
            </div>
            <div>
              All-In Cost: <strong>{calcResult.currency_symbol} {Number(calcResult.all_in_acquisition_cost).toLocaleString()}</strong>
            </div>
          </div>
        )}
      </div>

      <div className="bg-card text-card-foreground rounded-2xl border border-border shadow-card p-6 space-y-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground bg-muted px-2.5 py-1 rounded-full border border-border">
            White-Label Enterprise SaaS Engine
          </span>
          <h3 className="text-lg font-extrabold text-foreground mt-1.5">Multi-Tenant Custom Domain Branding</h3>
        </div>

        <form onSubmit={handleProvisionTenant} className="grid grid-cols-2 gap-3 text-xs">
          <div>
            <label className="font-bold text-foreground">Brand Name</label>
            <input type="text" value={brandName} onChange={(e) => setBrandName(e.target.value)} className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <div>
            <label className="font-bold text-foreground">Tenant Slug</label>
            <input type="text" value={tenantSlug} onChange={(e) => setTenantSlug(e.target.value)} className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <div>
            <label className="font-bold text-foreground">Custom Domain</label>
            <input type="text" value={customDomain} onChange={(e) => setCustomDomain(e.target.value)} className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <div>
            <label className="font-bold text-foreground">Theme Hex</label>
            <input type="text" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="w-full mt-1 px-3 py-2 bg-background text-foreground border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </div>
          <div className="col-span-2">
            <button type="submit" className="px-5 py-2.5 bg-secondary text-secondary-foreground border border-border font-bold rounded-xl shadow-soft-xs hover:bg-secondary/80 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              Provision White-Label Tenant
            </button>
          </div>
        </form>

        {tenantRes && (
          <div className="p-3.5 rounded-xl border border-border text-xs text-white" style={{ backgroundColor: tenantRes.primary_color || '#0453fb' }}>
            <div className="font-extrabold">{tenantRes.brand_name} ({tenantRes.status})</div>
            <div>Domain: {tenantRes.custom_domain} • Tier: {tenantRes.subscription_tier}</div>
          </div>
        )}
      </div>
    </div>
  );
}
