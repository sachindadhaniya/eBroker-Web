import { useMemo } from 'react';
import {
  getListingTypeBadgeStyle,
  normalizeListingTypes,
} from '@/utils/listingTypes';

const ListingTypeSelect = ({
  listingTypes,
  value,
  onChange,
  label = 'Listing Type',
  className = '',
  disabled = false,
}) => {
  const options = useMemo(() => normalizeListingTypes(listingTypes), [listingTypes]);

  const handleSelect = (item) => {
    if (disabled) return;
    onChange?.({
      listing_type_id: item.id,
      slug: item.slug,
      base_type: item.base_type,
      enable_pg_inventory: Boolean(item.enable_pg_inventory),
      enable_rent_duration: Boolean(item.enable_rent_duration),
    });
  };

  return (
    <div className={className}>
      {label ? (
        <span className="mb-2 block text-sm font-medium text-foreground">{label}</span>
      ) : null}
      <div
        role="radiogroup"
        aria-label={label || 'Listing Type'}
        className="flex flex-wrap items-center gap-2"
      >
        {options.map((item) => {
          const isSelected =
            value !== undefined &&
            value !== null &&
            value !== '' &&
            (String(value) === String(item.id) ||
              String(value).toLowerCase() === String(item.slug).toLowerCase());

          const badgeStyle = getListingTypeBadgeStyle(item);
          const hasAdminColors = Boolean(badgeStyle.backgroundColor || badgeStyle.color);

          return (
            <button
              key={item.slug || item.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={disabled}
              onClick={() => handleSelect(item)}
              style={isSelected && hasAdminColors ? badgeStyle : undefined}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 ${
                isSelected
                  ? hasAdminColors
                    ? 'border-transparent shadow-sm'
                    : 'border-primary bg-primary text-primary-foreground shadow-sm'
                  : 'border-border bg-background text-foreground hover:bg-muted'
              }`}
            >
              {!isSelected && item.badge_bg_color ? (
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.badge_bg_color }}
                />
              ) : null}
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ListingTypeSelect;
