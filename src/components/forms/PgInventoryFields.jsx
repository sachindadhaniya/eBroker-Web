import React from 'react';
import { usePgOptions } from '@/hooks/usePgOptions';

export const PG_FOOD_OPTIONS = [
  { value: 'VEG_ONLY', label: 'Veg Only' },
  { value: 'JAIN_AVAILABLE', label: 'Jain Available' },
  { value: 'NON_VEG_ALLOWED', label: 'Non-Veg Allowed' },
  { value: 'NO_MEALS', label: 'No Meals' },
];

export const PG_GENDER_OPTIONS = [
  { value: 'BOYS_ONLY', label: 'Boys Only' },
  { value: 'GIRLS_ONLY', label: 'Girls Only' },
  { value: 'COED', label: 'Co-Ed / Unisex' },
];

export const PG_OCCUPANCY_OPTIONS = [
  { value: 'SINGLE', label: 'Single' },
  { value: 'DOUBLE', label: 'Double' },
  { value: 'TRIPLE', label: 'Triple' },
  { value: 'FOUR_PLUS', label: '4+ Sharing' },
];

export const PG_VISITOR_OPTIONS = [
  { value: 'COMMON_AREA_ONLY', label: 'Common Area Only' },
  { value: 'ALLOWED_DAYTIME', label: 'Allowed Daytime' },
  { value: 'PARENTS_ONLY', label: 'Parents Only' },
  { value: 'NOT_ALLOWED', label: 'Not Allowed' },
  { value: 'NO_RESTRICTION', label: 'No Restriction' },
];

export const PG_MEAL_OPTIONS = ['BREAKFAST', 'LUNCH', 'EVENING_SNACKS', 'DINNER'];
export const PG_AMENITY_OPTIONS = [
  'WIFI',
  'AC',
  'LAUNDRY',
  'DAILY_HOUSEKEEPING',
  'POWER_BACKUP',
  'CCTV',
  'PARKING',
  'GYM',
  'RO_WATER',
  'FRIDGE',
];

const DEFAULT_BEDS_BY_OCCUPANCY = {
  SINGLE: 1,
  DOUBLE: 2,
  TRIPLE: 3,
  FOUR_PLUS: 4,
};

export function createEmptyPgRoom(occupancyType = 'DOUBLE') {
  const defaultBeds = DEFAULT_BEDS_BY_OCCUPANCY[occupancyType] || 2;
  return {
    occupancy_type: occupancyType,
    monthly_rent_per_bed: '',
    total_beds: defaultBeds,
    available_beds: defaultBeds,
    security_deposit: '',
    has_attached_washroom: true,
    has_air_conditioning: false,
    has_balcony: false,
    is_available: true,
  };
}

export function createDefaultPgData(initialData = null) {
  return {
    food_preference: initialData?.food_preference || 'VEG_ONLY',
    gender_preference: initialData?.gender_preference || 'BOYS_ONLY',
    meal_offerings: Array.isArray(initialData?.meal_offerings)
      ? initialData.meal_offerings
      : ['BREAKFAST', 'DINNER'],
    curfew_time: initialData?.curfew_time || '10:30 PM',
    gate_closing_time: initialData?.gate_closing_time || '',
    notice_period_days: initialData?.notice_period_days ?? 30,
    lock_in_period_months: initialData?.lock_in_period_months ?? '',
    electricity_policy: initialData?.electricity_policy || '',
    suitable_for: Array.isArray(initialData?.suitable_for) ? initialData.suitable_for : [],
    rule_flags: Array.isArray(initialData?.rule_flags) ? initialData.rule_flags : [],
    visitor_policy: initialData?.visitor_policy || 'COMMON_AREA_ONLY',
    amenities: Array.isArray(initialData?.amenities)
      ? initialData.amenities
      : ['WIFI', 'DAILY_HOUSEKEEPING'],
    house_rules: initialData?.house_rules || '',
    rooms:
      Array.isArray(initialData?.rooms) && initialData.rooms.length > 0
        ? initialData.rooms.map((r) => ({
            occupancy_type: r.occupancy_type || 'DOUBLE',
            monthly_rent_per_bed: r.monthly_rent_per_bed ?? '',
            total_beds: r.total_beds ?? 2,
            available_beds: r.available_beds ?? 0,
            security_deposit: r.security_deposit ?? '',
            has_attached_washroom: Boolean(r.has_attached_washroom),
            has_air_conditioning: Boolean(r.has_air_conditioning),
            has_balcony: Boolean(r.has_balcony),
            is_available: r.is_available !== undefined ? Boolean(r.is_available) : Number(r.available_beds) > 0,
          }))
        : [createEmptyPgRoom('DOUBLE')],
  };
}

export function buildPgPayload(pgData) {
  if (!pgData) return null;
  const sanitizedRooms = (Array.isArray(pgData.rooms) ? pgData.rooms : [])
    .map((r) => {
      const total = Math.max(1, Number(r.total_beds) || 1);
      const avail = Math.min(total, Math.max(0, Number(r.available_beds) || 0));
      return {
        occupancy_type: r.occupancy_type || 'DOUBLE',
        monthly_rent_per_bed: Number(r.monthly_rent_per_bed),
        total_beds: total,
        available_beds: avail,
        security_deposit:
          r.security_deposit === '' || r.security_deposit === null || r.security_deposit === undefined
            ? null
            : Number(r.security_deposit),
        has_attached_washroom: Boolean(r.has_attached_washroom),
        has_air_conditioning: Boolean(r.has_air_conditioning),
        has_balcony: Boolean(r.has_balcony),
        is_available: Boolean(r.is_available) && avail > 0,
      };
    })
    .filter((r) => Number.isFinite(r.monthly_rent_per_bed) && r.monthly_rent_per_bed >= 500);

  if (sanitizedRooms.length === 0) return null;

  return {
    food_preference: pgData.food_preference || 'VEG_ONLY',
    gender_preference: pgData.gender_preference || 'BOYS_ONLY',
    meal_offerings: Array.isArray(pgData.meal_offerings) ? pgData.meal_offerings : [],
    curfew_time: pgData.curfew_time || '10:30 PM',
    gate_closing_time: pgData.gate_closing_time || null,
    notice_period_days: Number(pgData.notice_period_days) || 0,
    lock_in_period_months:
      pgData.lock_in_period_months === '' ||
      pgData.lock_in_period_months === null ||
      pgData.lock_in_period_months === undefined
        ? null
        : Math.max(0, Number(pgData.lock_in_period_months) || 0),
    electricity_policy: pgData.electricity_policy || null,
    suitable_for: Array.isArray(pgData.suitable_for) ? pgData.suitable_for : [],
    rule_flags: Array.isArray(pgData.rule_flags) ? pgData.rule_flags : [],
    visitor_policy: pgData.visitor_policy || 'COMMON_AREA_ONLY',
    amenities: Array.isArray(pgData.amenities) ? pgData.amenities : [],
    house_rules: pgData.house_rules || null,
    rooms: sanitizedRooms,
  };
}

function getNextOccupancyType(rooms) {
  const used = new Set((rooms || []).map((r) => r.occupancy_type));
  const order = ['SINGLE', 'DOUBLE', 'TRIPLE', 'FOUR_PLUS'];
  const nextUnused = order.find((occ) => !used.has(occ));
  return nextUnused || order[(rooms?.length || 0) % order.length];
}

export default function PgInventoryFields({ value, onChange }) {
  const { pgOptions } = usePgOptions();
  const pgData = value || createDefaultPgData();
  const rooms = Array.isArray(pgData.rooms) && pgData.rooms.length > 0 ? pgData.rooms : [createEmptyPgRoom('DOUBLE')];

  const updateField = (field, nextValue) => {
    onChange?.({ ...pgData, [field]: nextValue });
  };

  const toggleArrayItem = (field, item) => {
    const current = Array.isArray(pgData[field]) ? pgData[field] : [];
    const next = current.includes(item)
      ? current.filter((x) => x !== item)
      : [...current, item];
    updateField(field, next);
  };

  const updateRoom = (index, field, nextValue) => {
    const nextRooms = rooms.map((room, i) => {
      if (i !== index) return room;
      const updated = { ...room, [field]: nextValue };
      if (field === 'available_beds') {
        updated.is_available = Number(nextValue) > 0;
      }
      return updated;
    });
    updateField('rooms', nextRooms);
  };

  const addRoom = () => {
    const nextOccupancy = getNextOccupancyType(rooms);
    updateField('rooms', [...rooms, createEmptyPgRoom(nextOccupancy)]);
  };

  const removeRoom = (index) => {
    if (rooms.length <= 1) return;
    updateField('rooms', rooms.filter((_, i) => i !== index));
  };

  const totalBeds = rooms.reduce((sum, r) => sum + (Math.max(0, Number(r.total_beds) || 0)), 0);
  const vacantBeds = rooms.reduce((sum, r) => sum + (Math.max(0, Number(r.available_beds) || 0)), 0);
  const validRents = rooms
    .map((r) => Number(r.monthly_rent_per_bed))
    .filter((rent) => Number.isFinite(rent) && rent >= 500);
  const startingRent = validRents.length > 0 ? Math.min(...validRents) : null;

  return (
    <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm sm:text-base font-bold text-foreground">
            PG / Co-Living Details &amp; Bed-Sharing Inventory
          </h4>
          <p className="text-xs text-muted-foreground">
            Saved automatically after your property is submitted (at least one room with rent &ge; ₹500/bed).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
          <span className="rounded-full bg-background border border-border px-2.5 py-1 text-foreground">
            {totalBeds} Total Beds
          </span>
          <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-emerald-700 dark:text-emerald-300">
            {vacantBeds} Vacant
          </span>
          {startingRent !== null && (
            <span className="rounded-full bg-primary/15 border border-primary/30 px-2.5 py-1 text-primary">
              From ₹{startingRent.toLocaleString('en-IN')}/bed
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
        <label className="space-y-1">
          <span className="font-semibold text-foreground">Gender Preference</span>
          <select
            value={pgData.gender_preference}
            onChange={(e) => updateField('gender_preference', e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-foreground"
          >
            {PG_GENDER_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <span className="font-semibold text-foreground">Food Preference</span>
          <select
            value={pgData.food_preference}
            onChange={(e) => updateField('food_preference', e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-foreground"
          >
            {PG_FOOD_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <span className="font-semibold text-foreground">Visitor Policy</span>
          <select
            value={pgData.visitor_policy}
            onChange={(e) => updateField('visitor_policy', e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-foreground"
          >
            {PG_VISITOR_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <span className="font-semibold text-foreground">Curfew Time</span>
          <input
            type="text"
            value={pgData.curfew_time}
            onChange={(e) => updateField('curfew_time', e.target.value)}
            placeholder="10:30 PM"
            className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-foreground"
          />
        </label>

        <label className="space-y-1">
          <span className="font-semibold text-foreground">Gate Closing Time</span>
          <input
            type="text"
            value={pgData.gate_closing_time}
            onChange={(e) => updateField('gate_closing_time', e.target.value)}
            placeholder="11:00 PM"
            className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-foreground"
          />
        </label>

        <label className="space-y-1">
          <span className="font-semibold text-foreground">Notice Period (Days)</span>
          <input
            type="number"
            min="0"
            max="180"
            value={pgData.notice_period_days}
            onChange={(e) => updateField('notice_period_days', e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-foreground"
          />
        </label>

        <label className="space-y-1">
          <span className="font-semibold text-foreground">Lock-in Period (Months)</span>
          <input
            type="number"
            min="0"
            max="60"
            placeholder="0 (No lock-in)"
            value={pgData.lock_in_period_months ?? ''}
            onChange={(e) => updateField('lock_in_period_months', e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-foreground"
          />
        </label>

        <label className="space-y-1">
          <span className="font-semibold text-foreground">Electricity Policy</span>
          <select
            value={pgData.electricity_policy || ''}
            onChange={(e) => updateField('electricity_policy', e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-foreground"
          >
            <option value="">Select Policy</option>
            {pgOptions.electricity_policy.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="space-y-1.5 text-xs">
        <div className="font-semibold text-foreground">Suitable For</div>
        <div className="flex flex-wrap gap-2">
          {pgOptions.suitable_for.map((opt) => {
            const active = (pgData.suitable_for || []).includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => toggleArrayItem('suitable_for', opt.value)}
                className={`px-2.5 py-1 rounded-full font-semibold border transition ${
                  active
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-background text-muted-foreground border-border hover:border-emerald-500/50'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5 text-xs">
        <div className="font-semibold text-foreground">Meals Included</div>
        <div className="flex flex-wrap gap-2">
          {pgOptions.meal.map((opt) => {
            const active = (pgData.meal_offerings || []).includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => toggleArrayItem('meal_offerings', opt.value)}
                className={`px-2.5 py-1 rounded-full font-semibold border transition ${
                  active
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background text-muted-foreground border-border hover:border-primary/50'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5 text-xs">
        <div className="font-semibold text-foreground">PG Amenities</div>
        <div className="flex flex-wrap gap-2">
          {pgOptions.amenity.map((opt) => {
            const active = (pgData.amenities || []).includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => toggleArrayItem('amenities', opt.value)}
                className={`px-2.5 py-1 rounded-full font-semibold border transition ${
                  active
                    ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/40'
                    : 'bg-background text-muted-foreground border-border hover:border-amber-500/40'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-1.5 text-xs">
        <div className="font-semibold text-foreground">House Rule Flags</div>
        <div className="flex flex-wrap gap-2">
          {pgOptions.rule.map((opt) => {
            const active = (pgData.rule_flags || []).includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => toggleArrayItem('rule_flags', opt.value)}
                className={`px-2.5 py-1 rounded-full font-semibold border transition ${
                  active
                    ? 'bg-slate-800 text-white border-slate-800 dark:bg-slate-200 dark:text-slate-900 dark:border-slate-200'
                    : 'bg-background text-muted-foreground border-border hover:border-foreground/40'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-foreground">Room Sharing Inventory</span>
          <button
            type="button"
            onClick={addRoom}
            className="text-primary font-bold hover:underline"
          >
            + Add Sharing Option
          </button>
        </div>

        <div className="space-y-2.5">
          {rooms.map((room, idx) => (
            <div key={idx} className="border border-border rounded-xl p-3 bg-background/80 space-y-2">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                <select
                  value={room.occupancy_type}
                  onChange={(e) => updateRoom(idx, 'occupancy_type', e.target.value)}
                  className="rounded-lg border border-border bg-background px-2 py-1.5 text-foreground"
                >
                  {PG_OCCUPANCY_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min="500"
                  placeholder="Rent/Bed (₹)"
                  value={room.monthly_rent_per_bed}
                  onChange={(e) => updateRoom(idx, 'monthly_rent_per_bed', e.target.value)}
                  className="rounded-lg border border-border bg-background px-2 py-1.5 text-foreground"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Deposit (₹)"
                  value={room.security_deposit}
                  onChange={(e) => updateRoom(idx, 'security_deposit', e.target.value)}
                  className="rounded-lg border border-border bg-background px-2 py-1.5 text-foreground"
                />
                <input
                  type="number"
                  min="1"
                  max="50"
                  placeholder="Total Beds"
                  value={room.total_beds}
                  onChange={(e) => updateRoom(idx, 'total_beds', e.target.value)}
                  className="rounded-lg border border-border bg-background px-2 py-1.5 text-foreground"
                />
                <input
                  type="number"
                  min="0"
                  max="50"
                  placeholder="Vacant"
                  value={room.available_beds}
                  onChange={(e) => updateRoom(idx, 'available_beds', e.target.value)}
                  className="rounded-lg border border-border bg-background px-2 py-1.5 text-foreground"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-3">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(room.has_attached_washroom)}
                      onChange={(e) => updateRoom(idx, 'has_attached_washroom', e.target.checked)}
                    />
                    <span>Attached Bath</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(room.has_air_conditioning)}
                      onChange={(e) => updateRoom(idx, 'has_air_conditioning', e.target.checked)}
                    />
                    <span>AC</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(room.has_balcony)}
                      onChange={(e) => updateRoom(idx, 'has_balcony', e.target.checked)}
                    />
                    <span>Balcony</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(room.is_available)}
                      onChange={(e) => updateRoom(idx, 'is_available', e.target.checked)}
                    />
                    <span>Available</span>
                  </label>
                </div>

                {rooms.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRoom(idx)}
                    className="text-destructive font-semibold hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <label className="block space-y-1 text-xs">
        <span className="font-semibold text-foreground">House Rules / Notes</span>
        <textarea
          rows={2}
          value={pgData.house_rules}
          onChange={(e) => updateField('house_rules', e.target.value)}
          placeholder="No smoking/alcohol inside premises, electricity billed separately..."
          className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-foreground"
        />
      </label>
    </div>
  );
}
