import { useQuery } from '@tanstack/react-query';
import { getListingTypesApi } from '@/api/apiRoutes';
import { DEFAULT_LISTING_TYPES, normalizeListingTypes } from '@/utils/listingTypes';

const LISTING_TYPES_STALE_TIME = 5 * 60 * 1000;

async function fetchListingTypes() {
  if (typeof window === 'undefined') {
    return DEFAULT_LISTING_TYPES;
  }

  try {
    const json = await getListingTypesApi();
    if (!json || json.error || !Array.isArray(json.data) || json.data.length === 0) {
      return DEFAULT_LISTING_TYPES;
    }
    return normalizeListingTypes(json.data);
  } catch {
    return DEFAULT_LISTING_TYPES;
  }
}

export function useListingTypes() {
  const query = useQuery({
    queryKey: ['listing-types'],
    queryFn: fetchListingTypes,
    staleTime: LISTING_TYPES_STALE_TIME,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  const listingTypes =
    Array.isArray(query.data) && query.data.length > 0
      ? query.data
      : DEFAULT_LISTING_TYPES;

  return {
    listingTypes,
    isLoading: query.isLoading,
    isError: query.isError,
    refetch: query.refetch,
  };
}
