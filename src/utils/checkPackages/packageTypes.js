export const PackageTypes = {
  PROPERTY_LIST: "property_list",
  PROPERTY_FEATURE: "property_feature",
  PROJECT_LIST: "project_list",
  PROJECT_FEATURE: "project_feature",
  MORTGAGE_CALCULATOR_DETAIL: "mortgage_calculator_detail",
  PREMIUM_PROPERTIES: "premium_properties",
  PROJECT_ACCESS: "project_access",
  AGENT_WATERMARK: "agent_watermark",
  PREMIUM_PROJECTS: "premium_projects",
  LEAD_ACCESS: "lead_access",
  AGENCY_TEAM_SEATS: "agency_team_seats",
  AGENCY_BRANCHES: "agency_branches",
  BUILDER_SALES_TEAM: "builder_sales_team",
  PHOTOS_PER_LISTING: "photos_per_listing",
  VIDEO_UPLOADS: "video_uploads",
  VIRTUAL_TOURS: "virtual_tours",
  BROCHURE_UPLOADS: "brochure_uploads",
};

export const PackagesWithLimit = [
  PackageTypes.PROPERTY_LIST,
  PackageTypes.PROPERTY_FEATURE,
  PackageTypes.PROJECT_LIST,
  PackageTypes.PROJECT_FEATURE,
  PackageTypes.PREMIUM_PROJECTS,
  PackageTypes.LEAD_ACCESS,
  PackageTypes.AGENCY_TEAM_SEATS,
  PackageTypes.AGENCY_BRANCHES,
  PackageTypes.BUILDER_SALES_TEAM,
  PackageTypes.PHOTOS_PER_LISTING,
];

const FEATURE_TYPE_ALIASES = {
  property_list: PackageTypes.PROPERTY_LIST,
  property_listing_quota: PackageTypes.PROPERTY_LIST,
  property_listing: PackageTypes.PROPERTY_LIST,
  project_list: PackageTypes.PROJECT_LIST,
  project_listing_quota: PackageTypes.PROJECT_LIST,
  project_listing: PackageTypes.PROJECT_LIST,
  property_feature: PackageTypes.PROPERTY_FEATURE,
  property_feature_list: PackageTypes.PROPERTY_FEATURE,
  featured_listing_credits: PackageTypes.PROPERTY_FEATURE,
  featured_listings: PackageTypes.PROPERTY_FEATURE,
  project_feature: PackageTypes.PROJECT_FEATURE,
  project_feature_list: PackageTypes.PROJECT_FEATURE,
  featured_project_credits: PackageTypes.PROJECT_FEATURE,
  featured_projects: PackageTypes.PROJECT_FEATURE,
  mortgage_calculator_detail: PackageTypes.MORTGAGE_CALCULATOR_DETAIL,
  premium_properties: PackageTypes.PREMIUM_PROPERTIES,
  project_access: PackageTypes.PROJECT_ACCESS,
  project_list_access: PackageTypes.PROJECT_ACCESS,
  premium_projects: PackageTypes.PREMIUM_PROJECTS,
  lead_access: PackageTypes.LEAD_ACCESS,
  buyer_contact_unlock_credits: PackageTypes.LEAD_ACCESS,
  agency_team_seats: PackageTypes.AGENCY_TEAM_SEATS,
  team_member_seats: PackageTypes.AGENCY_TEAM_SEATS,
  top_search_boost: "top_search_boost",
  top_search_placement: "top_search_boost",
  dedicated_relationship_manager: "dedicated_relationship_manager",
  dedicated_account_manager: "dedicated_relationship_manager",
};

const FEATURE_NAME_ALIASES = {
  "property list": PackageTypes.PROPERTY_LIST,
  "property listing quota": PackageTypes.PROPERTY_LIST,
  "property listings": PackageTypes.PROPERTY_LIST,
  "project list": PackageTypes.PROJECT_LIST,
  "project listing quota": PackageTypes.PROJECT_LIST,
  "project listings": PackageTypes.PROJECT_LIST,
  "property feature list": PackageTypes.PROPERTY_FEATURE,
  "featured listing credits": PackageTypes.PROPERTY_FEATURE,
  "featured listings": PackageTypes.PROPERTY_FEATURE,
  "featured property": PackageTypes.PROPERTY_FEATURE,
  "project feature list": PackageTypes.PROJECT_FEATURE,
  "featured project credits": PackageTypes.PROJECT_FEATURE,
  "featured projects": PackageTypes.PROJECT_FEATURE,
  "mortgage calculator detail access": PackageTypes.MORTGAGE_CALCULATOR_DETAIL,
  "mortgage calculator detail": PackageTypes.MORTGAGE_CALCULATOR_DETAIL,
  "premium properties access": PackageTypes.PREMIUM_PROPERTIES,
  "premium properties": PackageTypes.PREMIUM_PROPERTIES,
  "project list access": PackageTypes.PROJECT_ACCESS,
  "project access": PackageTypes.PROJECT_ACCESS,
  "premium projects access": PackageTypes.PREMIUM_PROJECTS,
  "premium projects": PackageTypes.PREMIUM_PROJECTS,
  "buyer contact unlock credits": PackageTypes.LEAD_ACCESS,
  "lead access": PackageTypes.LEAD_ACCESS,
  "team member seats": PackageTypes.AGENCY_TEAM_SEATS,
  "agency team seats": PackageTypes.AGENCY_TEAM_SEATS,
  "top search placement": "top_search_boost",
  "top search boost": "top_search_boost",
  "dedicated account manager": "dedicated_relationship_manager",
  "dedicated relationship manager": "dedicated_relationship_manager",
};

export const normalizeFeatureType = (type) => {
  if (!type || typeof type !== "string") return "";
  const normalized = type.trim().toLowerCase();
  return FEATURE_TYPE_ALIASES[normalized] || normalized;
};

export const normalizeFeatureNameKey = (name) => {
  if (!name || typeof name !== "string") return "";
  const normalized = name.trim().toLowerCase().replace(/\s+/g, " ");
  return FEATURE_NAME_ALIASES[normalized] || "";
};

export const getCanonicalFeatureKey = (feature) => {
  if (!feature || typeof feature !== "object") return "";
  const typeKey = normalizeFeatureType(feature.type ?? feature.feature?.type);
  if (typeKey) return typeKey;
  const nameKey = normalizeFeatureNameKey(feature.name ?? feature.feature?.name);
  if (nameKey) return nameKey;
  const id = feature.feature_id ?? feature.feature?.id ?? feature.id;
  return id !== undefined && id !== null ? `id:${id}` : "";
};

export const findMatchingFeature = (candidates, target, { useFeatureId = false } = {}) => {
  if (!Array.isArray(candidates) || !target) return null;

  if (target.id !== undefined && target.id !== null) {
    const idMatch = candidates.find((item) =>
      useFeatureId
        ? item?.feature_id === target.id || item?.feature?.id === target.id
        : item?.id === target.id || item?.feature_id === target.id || item?.feature?.id === target.id,
    );
    if (idMatch) return idMatch;
  }

  const targetType = normalizeFeatureType(target?.type ?? target?.feature?.type);
  if (targetType) {
    const typeMatch = candidates.find(
      (item) => normalizeFeatureType(item?.type ?? item?.feature?.type) === targetType,
    );
    if (typeMatch) return typeMatch;
  }

  const targetCanonical = getCanonicalFeatureKey(target);
  if (targetCanonical && !targetCanonical.startsWith("id:")) {
    const canonicalMatch = candidates.find(
      (item) => getCanonicalFeatureKey(item) === targetCanonical,
    );
    if (canonicalMatch) return canonicalMatch;
  }

  return null;
};

export const deduplicateFeatures = (features, assignedItems = []) => {
  if (!Array.isArray(features) || features.length === 0) return [];
  const assignedIds = new Set(
    (Array.isArray(assignedItems) ? assignedItems : [])
      .map((item) => item?.feature_id ?? item?.feature?.id ?? item?.id)
      .filter((id) => id !== undefined && id !== null),
  );

  const byKey = new Map();
  const order = [];

  for (const feature of features) {
    if (!feature) continue;
    const key = getCanonicalFeatureKey(feature) || `idx:${order.length}`;
    if (!byKey.has(key)) {
      byKey.set(key, feature);
      order.push(key);
      continue;
    }

    const existing = byKey.get(key);
    const existingAssigned = assignedIds.has(existing.id);
    const currentAssigned = assignedIds.has(feature.id);

    // Prefer a feature whose ID is directly referenced by the package(s),
    // or one that carries an explicit `type` over a legacy typeless row.
    if ((!existingAssigned && currentAssigned) || (!existing.type && feature.type && existingAssigned === currentAssigned)) {
      byKey.set(key, feature);
    }
  }

  return order.map((key) => byKey.get(key));
};
