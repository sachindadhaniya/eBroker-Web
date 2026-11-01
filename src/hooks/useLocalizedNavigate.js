import { useRouter } from "next/router";
import { useRouteLocale } from "@/hooks/useRouteLocale";
import { useSiteDefaultLanguage } from "@/hooks/useSiteDefaultLanguage";
import { buildLocalizedPath } from "@/utils/buildLocalizedPath";
import { staticLocaleArgs } from "@/utils/staticLocaleArgs";

export const useLocalizedNavigate = () => {
  const router = useRouter();
  const defaultLang = useSiteDefaultLanguage();
  // The URL is the source of truth for the page's lang/country: Redux lags it on a hard reload and during a header switch, which dropped /ar/uae from same-page navigations (e.g. the chat page auto-selecting a chat).
  const { activeLang, activeCountrySlug } = useRouteLocale();
  const mode = process.env.NEXT_PUBLIC_SEO === "false" ? "static" : "ssr";

  const localize = (href) =>
    buildLocalizedPath({
      href,
      lang: activeLang,
      countrySlug: activeCountrySlug,
      defaultLang,
      mode,
      ...staticLocaleArgs(),
    });

  // Callers pass router.pathname (a route template like "/[lang]/[country]/all/[slug]") with router.query spread in. Turn it into the real path — the lang/country prefix is re-added by localize() per the omit-default rules — and keep the params it consumed out of the query string.
  const resolveRouteTemplate = (target) => {
    const consumedKeys = new Set();
    let path = target.pathname;
    if (!path.includes("[")) return { path, consumedKeys };

    const LANG_COUNTRY_PREFIX = "/[lang]/[country]";
    if (path.startsWith(LANG_COUNTRY_PREFIX)) {
      path = path.slice(LANG_COUNTRY_PREFIX.length) || "/";
      consumedKeys.add("lang");
      consumedKeys.add("country");
    }

    const fill = (match, key) => {
      const value = target.query?.[key] ?? router.query?.[key];
      if (value === undefined || value === null) return match;
      consumedKeys.add(key);
      return Array.isArray(value) ? value.join("/") : String(value);
    };
    path = path.replace(/\[\.\.\.(\w+)\]/g, fill).replace(/\[(\w+)\]/g, fill);
    return { path, consumedKeys };
  };

  // lang/country are path segments and so are the current route's dynamic params (e.g. slug); callers spread router.query into URLs, which leaked them as ?lang=en&country=all&slug=home.
  const leakedKeys = new Set([
    "lang",
    "country",
    ...((router.pathname || "").match(/\[\.{0,3}(\w+)\]/g) || []).map((m) => m.replace(/[[\].]/g, "")),
  ]);

  const stripLeakedParams = (url) => {
    const queryStart = url.indexOf("?");
    if (queryStart === -1) return url;
    const hashStart = url.indexOf("#", queryStart);
    const params = new URLSearchParams(url.slice(queryStart + 1, hashStart === -1 ? undefined : hashStart));
    leakedKeys.forEach((key) => params.delete(key));
    const qs = params.toString();
    return `${url.slice(0, queryStart)}${qs ? `?${qs}` : ""}${hashStart === -1 ? "" : url.slice(hashStart)}`;
  };

  const localizeTarget = (target) => {
    if (typeof target === "string") {
      return stripLeakedParams(localize(target));
    }
    if (target && typeof target === "object" && typeof target.pathname === "string") {
      const { path, consumedKeys } = resolveRouteTemplate(target);
      const localizedPath = localize(path);
      const queryParams = new URLSearchParams();
      if (target.query) {
        Object.entries(target.query).forEach(([k, v]) => {
          if (consumedKeys.has(k) || leakedKeys.has(k)) return;
          if (v !== undefined && v !== null) {
            queryParams.set(k, String(v));
          }
        });
      }
      const qs = queryParams.toString();
      const hash = target.hash ? (target.hash.startsWith("#") ? target.hash : `#${target.hash}`) : "";
      return `${localizedPath}${qs ? `?${qs}` : ""}${hash}`;
    }
    return target;
  };

  // Next shows `as` in the address bar, so a bare `as` would drop the lang/country prefix that `href` just gained.
  // Callers build `as` as `/path?${new URLSearchParams(query)}`, which leaves a bare "?" when the query is empty (e.g. after clearing filters).
  const localizeAs = (as) => (typeof as === "string" ? stripLeakedParams(localize(as)).replace(/\?$/, "") : as);

  const isTemplateTarget = (target) =>
    target && typeof target === "object" && typeof target.pathname === "string" && target.pathname.includes("[");

  // A route-template target stays an object (template pathname + the params it needs) so Next knows which page and params the transition is for, and the real public URL goes in as `as`. Collapsing it to the public string instead lets Next re-resolve it through the proxy rewrite client-side, which dropped slug/lang/country from router.query and crashed pages reading them.
  const navigate = (method, href, as, options) => {
    if (isTemplateTarget(href)) {
      const { consumedKeys } = resolveRouteTemplate(href);
      const routeQuery = { ...href.query };
      consumedKeys.forEach((key) => {
        if (routeQuery[key] === undefined) routeQuery[key] = router.query?.[key];
      });
      return router[method]({ ...href, query: routeQuery }, as ? localizeAs(as) : localizeTarget(href), options);
    }
    return router[method](localizeTarget(href), localizeAs(as), options);
  };

  // Updates only the query of the route the router is on right now. The path (lang, country, slug) is taken from the router itself instead of recomputed from Redux, so it can't go stale or lose the slug while a header country/language switch is still navigating (which produced /properties/undefined/ and dropped /ar/).
  const updateQuery = (method, query = {}, options) => {
    const routeQuery = { ...query };
    leakedKeys.forEach((key) => {
      if (router.query?.[key] !== undefined) routeQuery[key] = router.query[key];
    });
    const publicParams = new URLSearchParams();
    Object.entries(query).forEach(([key, value]) => {
      if (!leakedKeys.has(key) && value !== undefined && value !== null) publicParams.set(key, String(value));
    });
    const qs = publicParams.toString();
    const currentPath = (router.asPath || "").split(/[?#]/)[0];
    return router[method]({ pathname: router.pathname, query: routeQuery }, `${currentPath}${qs ? `?${qs}` : ""}`, options);
  };

  return {
    push: (href, as, options) => navigate("push", href, as, options),
    replace: (href, as, options) => navigate("replace", href, as, options),
    pushQuery: (query, options) => updateQuery("push", query, options),
    replaceQuery: (query, options) => updateQuery("replace", query, options),
  };
};
