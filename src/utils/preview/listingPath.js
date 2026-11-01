const FOLDERS = { property: "/property-details/", project: "/project-details/" };

// Lowercase, accent-stripped, hyphen-separated; titles with no latin letters give ""
const slugify = (text) =>
  String(text || "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// The public path the listing will have; before saving the slug may be empty, so the title stands in for it
export const buildListingPath = (kind, slug, title) =>
  `${FOLDERS[kind] || FOLDERS.property}${String(slug || "").trim() || slugify(title)}`;
