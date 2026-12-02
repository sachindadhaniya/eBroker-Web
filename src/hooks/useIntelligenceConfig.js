import { useEffect, useState } from 'react';
import { getApiBaseUrl } from '@/utils/apiBase';

let cachedConfig = null;
let inflightPromise = null;

export function useIntelligenceConfig() {
  const [config, setConfig] = useState(cachedConfig);

  useEffect(() => {
    if (cachedConfig) {
      setConfig(cachedConfig);
      return;
    }

    let active = true;
    if (!inflightPromise) {
      inflightPromise = fetch(`${getApiBaseUrl()}/v1/intelligence/config`)
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (json && !json.error && json.data) {
            cachedConfig = json.data;
            return cachedConfig;
          }
          return null;
        })
        .catch(() => null);
    }

    inflightPromise.then((data) => {
      if (active && data) {
        setConfig(data);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const isModuleVisible = (slug, isAuthenticated = false) => {
    if (!config) return true;
    const detail = config.module_details?.[slug];
    if (!detail) {
      return config.modules?.[slug] !== false;
    }
    if (!detail.enabled || detail.visibility === 'hidden') return false;
    if (detail.visibility === 'authenticated' && !isAuthenticated) return false;
    return true;
  };

  return { config, isModuleVisible };
}
