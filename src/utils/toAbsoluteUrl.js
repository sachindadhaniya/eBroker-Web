// Social crawlers fetch og:image from outside the site, so a root-relative path means nothing to them
export const toAbsoluteUrl = (url, baseUrl = "") => {
  if (!url || !url.startsWith("/") || url.startsWith("//")) return url;
  return `${baseUrl.replace(/\/+$/, "")}${url}`;
};
