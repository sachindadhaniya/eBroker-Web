// A short static URL whose first segment turned out to be a country (/uk/properties/) rewritten with the default language spelled out (/en/uk/properties/), which the router resolves without guessing
export const toExplicitCountryPath = (asPath, defaultLang) => {
  const suffixStart = asPath.search(/[?#]/);
  const suffix = suffixStart === -1 ? "" : asPath.slice(suffixStart);
  const segments = (suffixStart === -1 ? asPath : asPath.slice(0, suffixStart)).split("/").filter(Boolean);
  return `/${defaultLang}/${segments.join("/")}/${suffix}`;
};
