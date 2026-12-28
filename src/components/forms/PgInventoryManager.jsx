import React, { useState } from 'react';
import api from '@/api/axiosMiddleware';
import { usePgOptions } from '@/hooks/usePgOptions';

const FOOD_OPTIONS = [
  { value: 'VEG_ONLY', label: 'Veg Only' },
  { value: 'JAIN_AVAILABLE', label: 'Jain Available' },
  { value: 'NON_VEG_ALLOWED', label: 'Non-Veg Allowed' },
  { value: 'NO_MEALS', label: 'No Meals' },
];

const GENDER_OPTIONS = [
  { value: 'BOYS_ONLY', label: 'Boys Only' },
  { value: 'GIRLS_ONLY', label: 'Girls Only' },
  { value: 'COED', label: 'Co-Ed / Unisex' },
];

const OCCUPANCY_OPTIONS = [
  { value: 'SINGLE', label: 'Single' },
  { value: 'DOUBLE', label: 'Double' },
  { value: 'TRIPLE', label: 'Triple' },
  { value: 'FOUR_PLUS', label: '4+ Sharing' },
];

const VISITOR_OPTIONS = [
  { value: 'COMMON_AREA_ONLY', label: 'Common Area Only' },
  { value: 'ALLOWED_DAYTIME', label: 'Allowed Daytime' },
  { value: 'PARENTS_ONLY', label: 'Parents Only' },
  { value: 'NOT_ALLOWED', label: 'Not Allowed' },
  { value: 'NO_RESTRICTION', label: 'No Restriction' },
];

const MEAL_OPTIONS = ['BREAKFAST', 'LUNCH', 'EVENING_SNACKS', 'DINNER'];
const AMENITY_OPTIONS = [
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

const emptyRoom = () => ({
  occupancy_type: 'DOUBLE',
  monthly_rent_per_bed: '',
  total_beds: 2,
  available_beds: 2,
  security_deposit: '',
  has_attached_washroom: true,
  has_air_conditioning: false,
  has_balcony: false,
});

export default function PgInventoryManager({ propertyId, initialData, onSaved, onCancel }) {
  const { pgOptions } = usePgOptions();
  const [foodPreference, setFoodPreference] = useState(initialData?.food_preference || 'VEG_ONLY');
  const [genderPreference, setGenderPreference] = useState(initialData?.gender_preference || 'BOYS_ONLY');
  const [mealOfferings, setMealOfferings] = useState(
    Array.isArray(initialData?.meal_offerings) ? initialData.meal_offerings : ['BREAKFAST', 'DINNER']
  );
  const [curfewTime, setCurfewTime] = useState(initialData?.curfew_time || '10:30 PM');
  const [gateClosingTime, setGateClosingTime] = useState(initialData?.gate_closing_time || '');
  const [noticePeriodDays, setNoticePeriodDays] = useState(initialData?.notice_period_days ?? 30);
  const [lockInPeriodMonths, setLockInPeriodMonths] = useState(initialData?.lock_in_period_months ?? '');
  const [electricityPolicy, setElectricityPolicy] = useState(initialData?.electricity_policy || '');
  const [suitableFor, setSuitableFor] = useState(
    Array.isArray(initialData?.suitable_for) ? initialData.suitable_for : []
  );
  const [ruleFlags, setRuleFlags] = useState(
    Array.isArray(initialData?.rule_flags) ? initialData.rule_flags : []
  );
  const [visitorPolicy, setVisitorPolicy] = useState(initialData?.visitor_policy || 'COMMON_AREA_ONLY');
  const [amenities, setAmenities] = useState(
    Array.isArray(initialData?.amenities) ? initialData.amenities : ['WIFI', 'DAILY_HOUSEKEEPING']
  );
  const [houseRules, setHouseRules] = useState(initialData?.house_rules || '');
  const [rooms, setRooms] = useState(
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
        }))
      : [emptyRoom()]
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const toggleItem = (list, setList, val) => {
    setList(list.includes(val) ? list.filter((item) => item !== val) : [...list, val]);
  };

  const updateRoom = (index, field, value) => {
    setRooms((prev) =>
      prev.map((room, i) => (i === index ? { ...room, [field]: value } : room))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const sanitizedRooms = rooms
      .map((r) => {
        const total = Math.max(1, Number(r.total_beds) || 1);
        const avail = Math.min(total, Math.max(0, Number(r.available_beds) || 0));
        return {
          occupancy_type: r.occupancy_type,
          monthly_rent_per_bed: Number(r.monthly_rent_per_bed),
          total_beds: total,
          available_beds: avail,
          security_deposit: r.security_deposit === '' ? null : Number(r.security_deposit),
          has_attached_washroom: Boolean(r.has_attached_washroom),
          has_air_conditioning: Boolean(r.has_air_conditioning),
          has_balcony: Boolean(r.has_balcony),
          is_available: avail > 0,
        };
      })
      .filter((r) => r.monthly_rent_per_bed >= 500);

    if (sanitizedRooms.length === 0) {
      setError('Add at least one room option with monthly rent per bed >= ₹500.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        food_preference: foodPreference,
        gender_preference: genderPreference,
        meal_offerings: mealOfferings,
        curfew_time: curfewTime,
        gate_closing_time: gateClosingTime || null,
        notice_period_days: Number(noticePeriodDays) || 0,
        lock_in_period_months:
          lockInPeriodMonths === '' || lockInPeriodMonths === null || lockInPeriodMonths === undefined
            ? null
            : Math.max(0, Number(lockInPeriodMonths) || 0),
        electricity_policy: electricityPolicy || null,
        suitable_for: suitableFor,
        rule_flags: ruleFlags,
        visitor_policy: visitorPolicy,
        amenities,
        house_rules: houseRules || null,
        rooms: sanitizedRooms,
      };
      const res = await api.post(`v1/properties/${propertyId}/pg-inventory`, payload);
      const json = res?.data;
      if (!json || json.error) {
        setError(json?.message || 'Failed to save PG details.');
        return;
      }
      setSuccess('PG details & bed inventory saved.');
      if (onSaved) onSaved(json.data);
    } catch (err) {
      const status = err?.response?.status;
      const serverMessage = err?.response?.data?.message;
      if (status === 401) {
        setError(serverMessage || 'Please sign in to save PG bed inventory.');
      } else if (status === 422) {
        const firstErr = Object.values(err?.response?.data?.errors || {})?.[0]?.[0];
        setError(firstErr || serverMessage || 'Validation error while saving PG details.');
      } else {
        setError(serverMessage || 'Network error while saving PG details.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-base font-extrabold text-foreground">Manage PG Rules & Bed Inventory</h4>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            Cancel
          </button>
        )}
      </div>

      {error && (
        <div className="rounded-lg bg-destructive/10 border border-destructive/30 px-3 py-2 text-xs text-destructive font-medium">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300 font-medium">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
        <label className="space-y-1">
          <span className="font-semibold text-foreground">Gender Preference</span>
          <select
            value={genderPreference}
            onChange={(e) => setGenderPreference(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-foreground"
          >
            {GENDER_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <span className="font-semibold text-foreground">Food Preference</span>
          <select
            value={foodPreference}
            onChange={(e) => setFoodPreference(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-foreground"
          >
            {FOOD_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <span className="font-semibold text-foreground">Visitor Policy</span>
          <select
            value={visitorPolicy}
            onChange={(e) => setVisitorPolicy(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-foreground"
          >
            {VISITOR_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </label>

        <label className="space-y-1">
          <span className="font-semibold text-foreground">Curfew Time</span>
          <input
            type="text"
            value={curfewTime}
            onChange={(e) => setCurfewTime(e.target.value)}
            placeholder="10:30 PM"
            className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-foreground"
          />
        </label>

        <label className="space-y-1">
          <span className="font-semibold text-foreground">Gate Closing Time</span>
          <input
            type="text"
            value={gateClosingTime}
            onChange={(e) => setGateClosingTime(e.target.value)}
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
            value={noticePeriodDays}
            onChange={(e) => setNoticePeriodDays(e.target.value)}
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
            value={lockInPeriodMonths}
            onChange={(e) => setLockInPeriodMonths(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-foreground"
          />
        </label>

        <label className="space-y-1">
          <span className="font-semibold text-foreground">Electricity Policy</span>
          <select
            value={electricityPolicy}
            onChange={(e) => setElectricityPolicy(e.target.value)}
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
            const active = suitableFor.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => toggleItem(suitableFor, setSuitableFor, opt.value)}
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
            const active = mealOfferings.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => toggleItem(mealOfferings, setMealOfferings, opt.value)}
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
            const active = amenities.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => toggleItem(amenities, setAmenities, opt.value)}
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
            const active = ruleFlags.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => toggleItem(ruleFlags, setRuleFlags, opt.value)}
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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-foreground">Room Sharing Inventory</span>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
              {rooms.length} {rooms.length === 1 ? 'Option' : 'Options'}
            </span>
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
              {rooms.reduce((sum, r) => sum + (Number(r.total_beds) || 0), 0)} Total Beds
            </span>
            <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              {rooms.reduce((sum, r) => sum + (Number(r.available_beds) || 0), 0)} Vacant
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              setRooms((prev) => {
                const used = new Set(prev.map((r) => r.occupancy_type));
                const nextOcc =
                  OCCUPANCY_OPTIONS.find((o) => !used.has(o.value))?.value || 'DOUBLE';
                const bedsMap = { SINGLE: 1, DOUBLE: 2, TRIPLE: 3, FOUR_PLUS: 4 };
                const beds = bedsMap[nextOcc] || 2;
                return [
                  ...prev,
                  {
                    ...emptyRoom(),
                    occupancy_type: nextOcc,
                    total_beds: beds,
                    available_beds: beds,
                  },
                ];
              })
            }
            className="text-primary font-bold hover:underline"
          >
            + Add Sharing Option
          </button>
        </div>

        <div className="space-y-2.5">
          {rooms.map((room, idx) => (
            <div key={idx} className="border border-border rounded-xl p-3 bg-muted/30 space-y-2">
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                <label className="space-y-1">
                  <span className="block text-[10px] font-semibold text-muted-foreground">Occupancy</span>
                  <select
                    value={room.occupancy_type}
                    onChange={(e) => updateRoom(idx, 'occupancy_type', e.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-2 py-1.5 text-foreground"
                  >
                    {OCCUPANCY_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1">
                  <span className="block text-[10px] font-semibold text-muted-foreground">Rent / Bed (₹)</span>
                  <input
                    type="number"
                    min="500"
                    placeholder="7500"
                    value={room.monthly_rent_per_bed}
                    onChange={(e) => updateRoom(idx, 'monthly_rent_per_bed', e.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-2 py-1.5 text-foreground"
                  />
                </label>
                <label className="space-y-1">
                  <span className="block text-[10px] font-semibold text-muted-foreground">Deposit (₹)</span>
                  <input
                    type="number"
                    min="0"
                    placeholder="15000"
                    value={room.security_deposit}
                    onChange={(e) => updateRoom(idx, 'security_deposit', e.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-2 py-1.5 text-foreground"
                  />
                </label>
                <label className="space-y-1">
                  <span className="block text-[10px] font-semibold text-muted-foreground">Total Beds</span>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    placeholder="2"
                    value={room.total_beds}
                    onChange={(e) => updateRoom(idx, 'total_beds', e.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-2 py-1.5 text-foreground"
                  />
                </label>
                <label className="space-y-1">
                  <span className="block text-[10px] font-semibold text-muted-foreground">Vacant Beds</span>
                  <input
                    type="number"
                    min="0"
                    max={Math.max(50, Number(room.total_beds) || 50)}
                    placeholder="2"
                    value={room.available_beds}
                    onChange={(e) => updateRoom(idx, 'available_beds', e.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-2 py-1.5 text-foreground"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-3">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={room.has_attached_washroom}
                      onChange={(e) => updateRoom(idx, 'has_attached_washroom', e.target.checked)}
                    />
                    <span>Attached Bath</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={room.has_air_conditioning}
                      onChange={(e) => updateRoom(idx, 'has_air_conditioning', e.target.checked)}
                    />
                    <span>AC</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={room.has_balcony}
                      onChange={(e) => updateRoom(idx, 'has_balcony', e.target.checked)}
                    />
                    <span>Balcony</span>
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={room.is_available !== false}
                      onChange={(e) => updateRoom(idx, 'is_available', e.target.checked)}
                    />
                    <span>Available</span>
                  </label>
                </div>

                {rooms.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setRooms((prev) => prev.filter((_, i) => i !== idx))}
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
          value={houseRules}
          onChange={(e) => setHouseRules(e.target.value)}
          placeholder="No smoking/alcohol inside premises, electricity billed separately..."
          className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-foreground"
        />
      </label>

      <div className="flex justify-end gap-2 pt-1">
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:opacity-90 disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save PG Inventory'}
        </button>
      </div>
    </form>
  );
}
