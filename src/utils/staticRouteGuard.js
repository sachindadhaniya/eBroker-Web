// A static-export URL like /all/properties spells out the all-countries scope, which the public short form leaves out (/properties); returns the short path, or null when the first segment isn't "all"
export const stripLeadingAll = (asPath) => {
  const match = /^\/all(\/[^?#]*)?([?#].*)?$/.exec(asPath || "");
  if (!match) return null;
  const rest = match[1] && match[1] !== "/" ? match[1] : "/";
  return `${rest}${match[2] || ""}`;
};

// Once the live language and country lists are loaded, a URL whose language or country the site doesn't have is a 404; a country-looking lang with country "all" is a short URL for that country and is handled elsewhere
export const isUnknownLocaleRoute = ({ lang, country, isKnownLanguage, countrySlugs }) => {
  if (!lang || !country) return false;
  const isCountryShort = country === "all" && countrySlugs.includes(lang);
  if (!isKnownLanguage(lang) && !isCountryShort) return true;
  return country !== "all" && !countrySlugs.includes(country);
};

// /xx/properties/some-slug where "xx" is no language: drops that first segment so the rest of the URL still opens (/properties/some-slug); null when the first segment isn't that language or nothing follows it
export const stripUnknownLangSegment = (asPath, lang) => {
  const match = /^\/([^/?#]+)(\/[^?#]*)?([?#].*)?$/.exec(asPath || "");
  if (!match || match[1] !== lang) return null;
  if (!match[2] || match[2] === "/") return null;
  return `${match[2]}${match[3] || ""}`;
};
