import { useEffect, useState } from "react";
import api from "@/api/axiosMiddleware";
import { GET_LOCATION_STATES } from "@/api/apiEndpoints";
import { getStatesRegistryApi } from "@/api/apiRoutes";

const cache = {
  locations: null,
  registry: null,
};

const inFlight = {
  locations: null,
  registry: null,
};

const normalizeRegistryItem = (item) => {
  const name = item?.name || item?.state_name || "";
  return {
    ...item,
    name,
    state_name: name,
  };
};

const fetchStatesBySource = (source) => {
  if (cache[source]) {
    return Promise.resolve(cache[source]);
  }
  if (inFlight[source]) {
    return inFlight[source];
  }

  const request =
    source === "registry"
      ? getStatesRegistryApi().then((res) => {
          if (res?.error) {
            throw new Error(res?.message || "Failed to load states registry.");
          }
          const list = Array.isArray(res?.states)
            ? res.states.map(normalizeRegistryItem).filter((s) => s.name)
            : [];
          cache.registry = list;
          return list;
        })
      : api.get(GET_LOCATION_STATES).then((res) => {
          const payload = res?.data;
          if (payload?.error) {
            throw new Error(payload?.message || "Failed to load states.");
          }
          const list = Array.isArray(payload?.data)
            ? payload.data.filter((s) => s?.name)
            : [];
          cache.locations = list;
          return list;
        });

  inFlight[source] = request.finally(() => {
    inFlight[source] = null;
  });

  return inFlight[source];
};

/**
 * Dynamically loads Indian states from backend APIs without hardcoded fallbacks.
 * - source: 'locations' -> GET v1/locations/states
 * - source: 'registry'  -> GET v1/valuation/states-registry
 */
export function useStatesList(source = "locations", enabled = true) {
  const [states, setStates] = useState(() => cache[source] || []);
  const [loading, setLoading] = useState(() => enabled && !cache[source]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!enabled) return;
    let active = true;

    if (cache[source]) {
      setStates(cache[source]);
      setLoading(false);
      setError("");
      return () => {
        active = false;
      };
    }

    setLoading(true);
    setError("");
    fetchStatesBySource(source)
      .then((list) => {
        if (active) {
          setStates(list);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setStates([]);
          setError(err?.message || "Unable to load states.");
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [source, enabled]);

  return { states, loading, error };
}

export default useStatesList;
