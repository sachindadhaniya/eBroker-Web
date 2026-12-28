export const DEFAULT_LISTING_TYPES = [
  {
    id: 1,
    name: 'Sell',
    slug: 'sell',
    description: 'Properties available for purchase',
    base_type: 0,
    badge_color: '#ffffff',
    badge_bg_color: '#00bad1',
    icon: null,
    sort_order: 1,
    is_active: true,
    is_system: true,
    enable_pg_inventory: false,
    enable_rent_duration: false,
    show_in_search: true,
    show_in_menu: false,
  },
  {
    id: 2,
    name: 'Rent',
    slug: 'rent',
    description: 'Properties available for rent',
    base_type: 1,
    badge_color: '#ffffff',
    badge_bg_color: '#ff9f43',
    icon: null,
    sort_order: 2,
    is_active: true,
    is_system: true,
    enable_pg_inventory: false,
    enable_rent_duration: true,
    show_in_search: true,
    show_in_menu: false,
  },
  {
    id: 3,
    name: 'PG / Co-Living',
    slug: 'pg',
    description: 'Paying guest and co-living accommodations',
    base_type: 1,
    badge_color: '#ffffff',
    badge_bg_color: '#8b5cf6',
    icon: 'ti ti-bed',
    sort_order: 3,
    is_active: true,
    is_system: false,
    enable_pg_inventory: true,
    enable_rent_duration: true,
    show_in_search: true,
    show_in_menu: true,
  },
];

function toBool(value, fallback = false) {
  if (typeof value === 'boolean') return value;
  if (value === 1 || value === '1' || value === 'true') return true;
  if (value === 0 || value === '0' || value === 'false') return false;
  return fallback;
}

export function isPgListingType(listingType) {
  if (!listingType) return false;
  return Boolean(
    toBool(listingType.enable_pg_inventory, false) ||
      String(listingType.slug || '').toLowerCase() === 'pg'
  );
}

export function isRentProperty(property, listingType) {
  if (listingType && Number(listingType.base_type) === 1) {
    return true;
  }
  const rawType = property?.property_type ?? property?.propery_type;
  return (
    rawType === 'rent' ||
    rawType === 'Rent' ||
    rawType === 1 ||
    rawType === '1' ||
    String(rawType || '').toLowerCase() === 'rent'
  );
}

export function normalizeListingTypes(rawTypes) {
  if (!Array.isArray(rawTypes) || rawTypes.length === 0) {
    return DEFAULT_LISTING_TYPES;
  }

  const normalized = rawTypes
    .filter((item) => item && typeof item === 'object' && (item.slug || item.name))
    .map((item, idx) => {
      const slug = String(item.slug || item.name || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      const baseType = Number(item.base_type) === 1 ? 1 : 0;

      return {
        id: item.id ?? idx + 1,
        name: String(item.name || slug || '').trim(),
        slug,
        description: item.description ? String(item.description) : '',
        base_type: baseType,
        badge_color:
          typeof item.badge_color === 'string' && item.badge_color.trim()
            ? item.badge_color.trim()
            : null,
        badge_bg_color:
          typeof item.badge_bg_color === 'string' && item.badge_bg_color.trim()
            ? item.badge_bg_color.trim()
            : null,
        icon: typeof item.icon === 'string' && item.icon.trim() ? item.icon.trim() : null,
        sort_order: Number.isFinite(Number(item.sort_order)) ? Number(item.sort_order) : idx,
        is_active: toBool(item.is_active, true),
        is_system: toBool(item.is_system, false),
        enable_pg_inventory: toBool(item.enable_pg_inventory, slug === 'pg'),
        enable_rent_duration: toBool(item.enable_rent_duration, baseType === 1),
        show_in_search: toBool(item.show_in_search, true),
        show_in_menu: toBool(item.show_in_menu, slug === 'pg'),
      };
    })
    .filter((item) => item.is_active && item.slug)
    .sort((a, b) => a.sort_order - b.sort_order || Number(a.id) - Number(b.id));

  return normalized.length > 0 ? normalized : DEFAULT_LISTING_TYPES;
}

export function resolvePropertyListingType(property, listingTypes = DEFAULT_LISTING_TYPES) {
  const list = normalizeListingTypes(listingTypes);

  if (!property) {
    return list.find((lt) => lt.slug === 'sell') || DEFAULT_LISTING_TYPES[0];
  }

  // 1. Match by listing_type_id
  if (
    property.listing_type_id !== undefined &&
    property.listing_type_id !== null &&
    property.listing_type_id !== ''
  ) {
    const byId = list.find((lt) => String(lt.id) === String(property.listing_type_id));
    if (byId) return byId;
  }

  // 2. Match by property.listing_type (object, slug string, name string, or numeric id)
  if (
    property.listing_type !== undefined &&
    property.listing_type !== null &&
    property.listing_type !== ''
  ) {
    if (typeof property.listing_type === 'object') {
      const obj = property.listing_type;
      if (obj.id !== undefined && obj.id !== null) {
        const byObjId = list.find((lt) => String(lt.id) === String(obj.id));
        if (byObjId) return byObjId;
      }
      if (obj.slug) {
        const byObjSlug = list.find(
          (lt) => String(lt.slug || '').toLowerCase() === String(obj.slug).toLowerCase()
        );
        if (byObjSlug) return byObjSlug;
      }
      if (obj.name || obj.slug) {
        return obj;
      }
    } else {
      const token = String(property.listing_type).trim().toLowerCase();
      const byToken = list.find(
        (lt) =>
          String(lt.slug || '').toLowerCase() === token ||
          String(lt.name || '').toLowerCase() === token ||
          String(lt.id) === token
      );
      if (byToken) return byToken;
    }
  }

  // 3. Fallback via legacy property_type / propery_type (0 -> sell, 1 -> rent)
  const rawType = property.property_type ?? property.propery_type;
  const normalized = String(rawType ?? '').trim().toLowerCase();
  const isRent = rawType === 1 || normalized === '1' || normalized === 'rent';

  if (isRent) {
    return (
      list.find((lt) => lt.slug === 'rent') ||
      list.find((lt) => lt.base_type === 1 && !isPgListingType(lt)) ||
      DEFAULT_LISTING_TYPES[1]
    );
  }

  return (
    list.find((lt) => lt.slug === 'sell') ||
    list.find((lt) => lt.base_type === 0) ||
    DEFAULT_LISTING_TYPES[0]
  );
}

export function getListingTypeBadgeStyle(listingType) {
  if (!listingType) return {};
  const style = {};
  if (typeof listingType.badge_color === 'string' && listingType.badge_color.trim()) {
    style.color = listingType.badge_color.trim();
  }
  if (typeof listingType.badge_bg_color === 'string' && listingType.badge_bg_color.trim()) {
    style.backgroundColor = listingType.badge_bg_color.trim();
  }
  return style;
}
