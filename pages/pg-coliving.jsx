import React, { useEffect, useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import MetaData from '@/components/meta/MetaData';
import Layout from '@/components/layout/Layout';
import NewBreadCrumb from '@/components/breadcrumb/NewBreadCrumb';
import PropertyHorizontalCard from '@/components/cards/PropertyHorizontalCard';
import PropertyVerticalCard from '@/components/cards/PropertyVerticalCard';
import { VerticlePropertyCardSkeleton } from '@/components/skeletons';
import PropertyHorizontalCardSkeleton from '@/components/skeletons/PropertyHorizontalCardSkeleton';
import { getApiBaseUrl } from '@/utils/apiBase';
import { useListingTypes } from '@/hooks/useListingTypes';
import { usePgOptions } from '@/hooks/usePgOptions';
import { isPgListingType } from '@/utils/listingTypes';
import { FiRefreshCw, FiHome, FiGrid, FiList, FiSliders } from 'react-icons/fi';

const GENDER_FILTERS = [
  { value: '', label: 'All' },
  { value: 'BOYS_ONLY', label: 'Boys' },
  { value: 'GIRLS_ONLY', label: 'Girls' },
  { value: 'COED', label: 'Co-Ed' },
];

const OCCUPANCY_FILTERS = [
  { value: '', label: 'Any Sharing' },
  { value: 'SINGLE', label: 'Single' },
  { value: 'DOUBLE', label: 'Double' },
  { value: 'TRIPLE', label: 'Triple' },
  { value: 'FOUR_PLUS', label: '4+ Sharing' },
];

const FOOD_FILTERS = [
  { value: '', label: 'Any Food' },
  { value: 'VEG_ONLY', label: 'Veg Only' },
  { value: 'JAIN_AVAILABLE', label: 'Jain Available' },
  { value: 'NON_VEG_ALLOWED', label: 'Non-Veg Allowed' },
  { value: 'NO_MEALS', label: 'No Meals' },
];

export default function PgColivingSearchPage() {
  const { listingTypes } = useListingTypes();
  const { pgOptions } = usePgOptions();

  const pgType = useMemo(
    () => (Array.isArray(listingTypes) ? listingTypes.find((lt) => isPgListingType(lt)) : null),
    [listingTypes]
  );
  const pgLabel = pgType?.name || 'PG & Co-Living';

  const [gender, setGender] = useState('');
  const [occupancyType, setOccupancyType] = useState('');
  const [foodPreference, setFoodPreference] = useState('');
  const [suitableFor, setSuitableFor] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [hasAc, setHasAc] = useState(false);
  const [hasAttachedWashroom, setHasAttachedWashroom] = useState(false);
  const [page, setPage] = useState(1);
  const [viewType, setViewType] = useState('grid');

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPgListings = useCallback(async () => {
    setLoading(true);
    setError('');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    try {
      const apiBase = getApiBaseUrl();
      const params = new URLSearchParams();
      if (gender) params.set('gender', gender);
      if (occupancyType) params.set('occupancy_type', occupancyType);
      if (foodPreference) params.set('food_preference', foodPreference);
      if (suitableFor) params.set('suitable_for', suitableFor);
      if (minPrice) params.set('min_price', String(minPrice));
      if (maxPrice) params.set('max_price', String(maxPrice));
      if (hasAc) params.set('has_ac', '1');
      if (hasAttachedWashroom) params.set('has_attached_washroom', '1');
      params.set('page', String(page));
      params.set('per_page', '12');

      const res = await fetch(`${apiBase}/v1/search/pg-coliving?${params.toString()}`, {
        signal: controller.signal,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || json.error) {
        setError(json.message || 'Could not load PG listings.');
        setItems([]);
        return;
      }

      if (Array.isArray(json.data)) {
        setItems(json.data);
        setMeta({
          current_page: 1,
          last_page: 1,
          total: json.data.length,
        });
      } else {
        const paginator = json.data || {};
        setItems(Array.isArray(paginator.data) ? paginator.data : []);
        setMeta({
          current_page: paginator.current_page || 1,
          last_page: paginator.last_page || 1,
          total: paginator.total || 0,
        });
      }
    } catch (err) {
      if (err?.name === 'AbortError') {
        setError('Request timed out while loading PG listings. Please try again.');
      } else {
        setError('Network error while loading PG listings.');
      }
      setItems([]);
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }, [gender, occupancyType, foodPreference, suitableFor, minPrice, maxPrice, hasAc, hasAttachedWashroom, page]);

  useEffect(() => {
    fetchPgListings();
  }, [fetchPgListings]);

  const handleFilterChange = (setter) => (val) => {
    setter(val);
    setPage(1);
  };

  const hasActiveFilters = Boolean(
    gender || occupancyType || foodPreference || suitableFor || minPrice || maxPrice || hasAc || hasAttachedWashroom
  );

  const clearFilters = () => {
    setGender('');
    setOccupancyType('');
    setFoodPreference('');
    setSuitableFor('');
    setMinPrice('');
    setMaxPrice('');
    setHasAc(false);
    setHasAttachedWashroom(false);
    setPage(1);
  };

  return (
    <Layout>
      <MetaData
        title={pgLabel}
        description="Find verified PG (Paying Guest) rooms, hostels, and co-living spaces with bed-level availability, food preferences, and house rules."
        pageName="/pg-coliving"
      />

      <NewBreadCrumb
        title={pgLabel}
        items={[{ label: pgLabel, href: '/pg-coliving', disable: true }]}
      />

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-12 gap-5">
          {/* Left Filter Sidebar — matches PropertyList.jsx */}
          <aside className="col-span-12 lg:col-span-3">
            <div className="bg-card border border-border rounded-2xl shadow-sm p-5 sticky top-24 space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <h2 className="inline-flex items-center gap-2 text-base font-bold text-foreground">
                  <FiSliders className="h-4 w-4 text-primary" />
                  Filters
                </h2>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Clear All
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pg-filter-gender" className="block text-xs font-bold text-foreground">
                  Gender
                </label>
                <select
                  id="pg-filter-gender"
                  value={gender}
                  onChange={(e) => handleFilterChange(setGender)(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {GENDER_FILTERS.map((f) => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pg-filter-occupancy" className="block text-xs font-bold text-foreground">
                  Sharing / Occupancy
                </label>
                <select
                  id="pg-filter-occupancy"
                  value={occupancyType}
                  onChange={(e) => handleFilterChange(setOccupancyType)(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {OCCUPANCY_FILTERS.map((f) => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pg-filter-food" className="block text-xs font-bold text-foreground">
                  Food Preference
                </label>
                <select
                  id="pg-filter-food"
                  value={foodPreference}
                  onChange={(e) => handleFilterChange(setFoodPreference)(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {FOOD_FILTERS.map((f) => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pg-filter-suitable-for" className="block text-xs font-bold text-foreground">
                  Suitable For
                </label>
                <select
                  id="pg-filter-suitable-for"
                  value={suitableFor}
                  onChange={(e) => handleFilterChange(setSuitableFor)(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">Anyone / All</option>
                  {pgOptions.suitable_for.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <label htmlFor="pg-filter-min-price" className="block text-xs font-bold text-foreground">
                    Min Rent (₹/bed)
                  </label>
                  <input
                    id="pg-filter-min-price"
                    type="number"
                    min="0"
                    placeholder="5000"
                    value={minPrice}
                    onChange={(e) => handleFilterChange(setMinPrice)(e.target.value)}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="pg-filter-max-price" className="block text-xs font-bold text-foreground">
                    Max Rent (₹/bed)
                  </label>
                  <input
                    id="pg-filter-max-price"
                    type="number"
                    min="0"
                    placeholder="25000"
                    value={maxPrice}
                    onChange={(e) => handleFilterChange(setMaxPrice)(e.target.value)}
                    className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>
              </div>

              <div className="space-y-2 pt-1 text-xs font-semibold text-foreground">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasAc}
                    onChange={(e) => handleFilterChange(setHasAc)(e.target.checked)}
                    className="rounded border-input"
                  />
                  <span>AC Only</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasAttachedWashroom}
                    onChange={(e) => handleFilterChange(setHasAttachedWashroom)(e.target.checked)}
                    className="rounded border-input"
                  />
                  <span>Attached Bath</span>
                </label>
              </div>

              <button
                type="button"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
                className="w-full rounded-xl border border-border bg-secondary hover:bg-secondary/80 disabled:opacity-50 px-4 py-2.5 text-xs font-bold text-secondary-foreground transition"
              >
                Clear Filters
              </button>
            </div>
          </aside>

          {/* Main Results Area — reuses PropertyVerticalCard / PropertyHorizontalCard */}
          <div className="col-span-12 lg:col-span-9">
            {/* Compact Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-card border border-border rounded-xl px-4 py-3 shadow-sm">
              <div className="text-sm font-semibold text-foreground">
                {loading
                  ? `Loading ${pgLabel}...`
                  : `${meta.total} ${meta.total === 1 ? 'Property' : 'Properties'} Found`}
              </div>

              <div className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-1">
                <button
                  type="button"
                  onClick={() => setViewType('grid')}
                  aria-label="Grid view"
                  aria-pressed={viewType === 'grid'}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                    viewType === 'grid'
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <FiGrid className="h-3.5 w-3.5" />
                  Grid
                </button>
                <button
                  type="button"
                  onClick={() => setViewType('list')}
                  aria-label="List view"
                  aria-pressed={viewType === 'list'}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                    viewType === 'list'
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <FiList className="h-3.5 w-3.5" />
                  List
                </button>
              </div>
            </div>

            {/* Cards Grid / List */}
            {loading ? (
              <div className={`grid gap-4 mt-4 ${viewType === 'list' ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'}`}>
                {[1, 2, 3, 4, 5, 6].map((k) =>
                  viewType === 'list' ? (
                    <PropertyHorizontalCardSkeleton key={k} />
                  ) : (
                    <VerticlePropertyCardSkeleton key={k} />
                  )
                )}
              </div>
            ) : error ? (
              <div className="mt-4 rounded-2xl border border-destructive/30 bg-destructive/10 p-8 text-center space-y-3">
                <p className="text-sm text-destructive font-semibold">{error}</p>
                <button
                  type="button"
                  onClick={fetchPgListings}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition"
                >
                  <FiRefreshCw className="h-3.5 w-3.5" />
                  Retry
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-border bg-card shadow-sm p-12 text-center space-y-3">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <FiHome className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-extrabold text-foreground">
                  {hasActiveFilters ? 'No PG listings match your filters' : 'No PG listings available yet'}
                </h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  {hasActiveFilters
                    ? 'Try clearing a filter to browse all available PG & co-living spaces.'
                    : 'Check back soon or browse all available properties.'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition"
                    >
                      Clear Filters
                    </button>
                  )}
                  <Link
                    href="/properties"
                    className="rounded-xl border border-border bg-background hover:bg-muted px-4 py-2 text-xs font-bold text-foreground transition"
                  >
                    Browse All Properties
                  </Link>
                </div>
              </div>
            ) : (
              <div className={`grid gap-4 mt-4 ${viewType === 'list' ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'}`}>
                {items.map((prop) => {
                  const pg = prop.pg_detail || prop.pgDetail || {};
                  const rooms = prop.pg_rooms || prop.pgRooms || [];
                  const availableBeds = rooms.reduce((sum, r) => sum + (Number(r.available_beds) || 0), 0);
                  const minPrice = rooms.length
                    ? Math.min(...rooms.map((r) => Number(r.monthly_rent_per_bed) || Infinity))
                    : Number(prop.price || 0);
                  const normalizedProp = {
                    ...prop,
                    price: Number.isFinite(minPrice) && minPrice > 0 ? minPrice : prop.price,
                    property_type: prop.property_type || 'rent',
                    listing_type: prop.listing_type || pgType || undefined,
                  };

                  return (
                    <div key={prop.id} className="flex flex-col gap-1.5">
                      {viewType === 'list' ? (
                        <PropertyHorizontalCard property={normalizedProp} />
                      ) : (
                        <PropertyVerticalCard property={normalizedProp} />
                      )}
                      {(pg.gender_preference || pg.food_preference || availableBeds > 0) && (
                        <div className="flex flex-wrap items-center gap-1.5 px-1">
                          {pg.gender_preference && (
                            <span className="rounded-md border border-border bg-muted/60 px-2 py-0.5 text-[10px] font-semibold text-foreground">
                              {pg.gender_preference.replace(/_/g, ' ')}
                            </span>
                          )}
                          {pg.food_preference && (
                            <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                              {pg.food_preference.replace(/_/g, ' ')}
                            </span>
                          )}
                          {availableBeds > 0 && (
                            <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                              {availableBeds} {availableBeds === 1 ? 'Bed' : 'Beds'} Left
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination */}
            {meta.last_page > 1 && (
              <div className="mt-8 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-xl border border-border bg-card hover:bg-muted px-4 py-2 text-xs font-bold text-foreground disabled:opacity-50 transition"
                >
                  Previous
                </button>
                <span className="text-xs font-semibold text-muted-foreground">
                  Page {meta.current_page} of {meta.last_page}
                </span>
                <button
                  type="button"
                  disabled={page >= meta.last_page}
                  onClick={() => setPage((p) => Math.min(meta.last_page, p + 1))}
                  className="rounded-xl border border-border bg-card hover:bg-muted px-4 py-2 text-xs font-bold text-foreground disabled:opacity-50 transition"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
