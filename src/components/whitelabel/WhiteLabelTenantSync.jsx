'use client';

import { useEffect } from 'react';
import { getApiBaseUrl } from '@/utils/apiBase';

export default function WhiteLabelTenantSync() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search || '');
    const slug = (params.get('tenant') || '').trim();
    const host = (window.location.hostname || '').trim().toLowerCase();

    if (!slug && (!host || host === 'localhost' || host === '127.0.0.1')) {
      return;
    }

    const query = slug
      ? `slug=${encodeURIComponent(slug)}`
      : `domain=${encodeURIComponent(host)}`;

    let active = true;
    fetch(`${getApiBaseUrl()}/v1/whitelabel/resolve?${query}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json || json.error || !json.tenant) return;
        const t = json.tenant;
        const root = document.documentElement;
        if (t.primary_color) {
          root.style.setProperty('--whitelabel-primary', t.primary_color);
          root.style.setProperty('--primary-color', t.primary_color);
        }
        if (t.secondary_color) {
          root.style.setProperty('--whitelabel-secondary', t.secondary_color);
        }
        if (t.tenant_slug) {
          root.setAttribute('data-whitelabel-tenant', t.tenant_slug);
        }
        if (t.brand_name) {
          document.title = t.brand_name;
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  return null;
}
