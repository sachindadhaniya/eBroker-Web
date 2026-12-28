import { useQuery } from '@tanstack/react-query';
import api from '@/api/axiosMiddleware';

export const DEFAULT_PG_OPTIONS = {
  suitable_for: [
    { id: 1, group_key: 'suitable_for', label: 'Students', value: 'STUDENTS', icon: null, sort_order: 1, is_active: true },
    { id: 2, group_key: 'suitable_for', label: 'Working Professionals', value: 'WORKING_PROFESSIONALS', icon: null, sort_order: 2, is_active: true },
    { id: 3, group_key: 'suitable_for', label: 'Anyone', value: 'ANYONE', icon: null, sort_order: 3, is_active: true },
  ],
  electricity_policy: [
    { id: 4, group_key: 'electricity_policy', label: 'Included in Rent', value: 'INCLUDED', icon: null, sort_order: 1, is_active: true },
    { id: 5, group_key: 'electricity_policy', label: 'Extra (Submeter)', value: 'EXTRA_SUBMETER', icon: null, sort_order: 2, is_active: true },
    { id: 6, group_key: 'electricity_policy', label: 'Split Equally', value: 'SPLIT_EQUALLY', icon: null, sort_order: 3, is_active: true },
    { id: 7, group_key: 'electricity_policy', label: 'Fixed Monthly', value: 'FIXED_MONTHLY', icon: null, sort_order: 4, is_active: true },
  ],
  rule: [
    { id: 8, group_key: 'rule', label: 'No Smoking', value: 'NO_SMOKING', icon: null, sort_order: 1, is_active: true },
    { id: 9, group_key: 'rule', label: 'No Alcohol', value: 'NO_ALCOHOL', icon: null, sort_order: 2, is_active: true },
    { id: 10, group_key: 'rule', label: 'No Loud Music', value: 'NO_LOUD_MUSIC', icon: null, sort_order: 3, is_active: true },
    { id: 11, group_key: 'rule', label: 'No Overnight Guests', value: 'NO_OVERNIGHT_GUESTS', icon: null, sort_order: 4, is_active: true },
    { id: 12, group_key: 'rule', label: 'Cooking Allowed', value: 'COOKING_ALLOWED', icon: null, sort_order: 5, is_active: true },
    { id: 13, group_key: 'rule', label: 'Pets Allowed', value: 'PETS_ALLOWED', icon: null, sort_order: 6, is_active: true },
  ],
  meal: [
    { id: 14, group_key: 'meal', label: 'Breakfast', value: 'BREAKFAST', icon: null, sort_order: 1, is_active: true },
    { id: 15, group_key: 'meal', label: 'Lunch', value: 'LUNCH', icon: null, sort_order: 2, is_active: true },
    { id: 16, group_key: 'meal', label: 'Evening Snacks', value: 'EVENING_SNACKS', icon: null, sort_order: 3, is_active: true },
    { id: 17, group_key: 'meal', label: 'Dinner', value: 'DINNER', icon: null, sort_order: 4, is_active: true },
  ],
  amenity: [
    { id: 18, group_key: 'amenity', label: 'WiFi', value: 'WIFI', icon: null, sort_order: 1, is_active: true },
    { id: 19, group_key: 'amenity', label: 'AC', value: 'AC', icon: null, sort_order: 2, is_active: true },
    { id: 20, group_key: 'amenity', label: 'Laundry', value: 'LAUNDRY', icon: null, sort_order: 3, is_active: true },
    { id: 21, group_key: 'amenity', label: 'Daily Housekeeping', value: 'DAILY_HOUSEKEEPING', icon: null, sort_order: 4, is_active: true },
    { id: 22, group_key: 'amenity', label: 'Power Backup', value: 'POWER_BACKUP', icon: null, sort_order: 5, is_active: true },
    { id: 23, group_key: 'amenity', label: 'CCTV', value: 'CCTV', icon: null, sort_order: 6, is_active: true },
    { id: 24, group_key: 'amenity', label: 'Parking', value: 'PARKING', icon: null, sort_order: 7, is_active: true },
    { id: 25, group_key: 'amenity', label: 'Gym', value: 'GYM', icon: null, sort_order: 8, is_active: true },
    { id: 26, group_key: 'amenity', label: 'RO Water', value: 'RO_WATER', icon: null, sort_order: 9, is_active: true },
    { id: 27, group_key: 'amenity', label: 'Fridge', value: 'FRIDGE', icon: null, sort_order: 10, is_active: true },
    { id: 28, group_key: 'amenity', label: 'Biometric Entry', value: 'BIOMETRIC_ENTRY', icon: null, sort_order: 11, is_active: true },
    { id: 29, group_key: 'amenity', label: 'Study Table', value: 'STUDY_TABLE', icon: null, sort_order: 12, is_active: true },
  ],
};

const PG_OPTIONS_STALE_TIME = 5 * 60 * 1000;

function normalizeGroup(items, fallback) {
  if (!Array.isArray(items) || items.length === 0) return fallback;
  const active = items
    .filter((item) => item && item.value && item.is_active !== false && item.is_active !== 0)
    .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0));
  return active.length > 0 ? active : fallback;
}

export function getPgOptionLabel(options, group, value) {
  if (!value) return '';
  const list = options?.[group] || DEFAULT_PG_OPTIONS[group] || [];
  const match = list.find(
    (item) => String(item.value).toUpperCase() === String(value).toUpperCase()
  );
  return match?.label || String(value).replace(/_/g, ' ');
}

async function fetchPgOptions() {
  if (typeof window === 'undefined') {
    return DEFAULT_PG_OPTIONS;
  }
  try {
    const res = await api.get('v1/pg-options');
    const json = res?.data;
    if (!json || json.error || !json.data || typeof json.data !== 'object') {
      return DEFAULT_PG_OPTIONS;
    }
    const raw = json.data;
    return {
      suitable_for: normalizeGroup(raw.suitable_for, DEFAULT_PG_OPTIONS.suitable_for),
      electricity_policy: normalizeGroup(raw.electricity_policy, DEFAULT_PG_OPTIONS.electricity_policy),
      rule: normalizeGroup(raw.rule, DEFAULT_PG_OPTIONS.rule),
      meal: normalizeGroup(raw.meal, DEFAULT_PG_OPTIONS.meal),
      amenity: normalizeGroup(raw.amenity, DEFAULT_PG_OPTIONS.amenity),
    };
  } catch {
    return DEFAULT_PG_OPTIONS;
  }
}

export function usePgOptions() {
  const query = useQuery({
    queryKey: ['pg-options'],
    queryFn: fetchPgOptions,
    staleTime: PG_OPTIONS_STALE_TIME,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  return {
    pgOptions: query.data || DEFAULT_PG_OPTIONS,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}
