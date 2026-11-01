const fs = require("fs");
const path = require("path");
const { listTopLevelPageNames } = require("./static-export-routing");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

async function main() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const endPoint = process.env.NEXT_PUBLIC_END_POINT || "/api/";
  if (!apiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is required to generate the locale manifest");
  }
  const base = `${apiUrl}${endPoint}`;

  const res = await fetch(`${base}get-system-languages-codes`).then((r) => r.json());
  if (res?.error || !res?.data) {
    throw new Error(res?.message || "get-system-languages-codes returned no data");
  }

  const languageCodes = res.data.language_codes || [];
  const countrySlugs = res.data.country_slugs || [];
  const defaultLang = res.data.default_language_code || "en";

  // These are top-level listing routes (pages/[lang]/[country]/agents|articles|categories); a country with the same slug would be shadowed by them.
  const reservedSlugs = ["agents", "articles", "categories"];
  const clashing = countrySlugs.filter((slug) => reservedSlugs.includes(slug));
  if (clashing.length > 0) {
    throw new Error(`Country slug(s) clash with reserved listing routes: ${clashing.join(", ")}`);
  }

  // Top-level routes are fixed at build time; a static export uses them to tell a language or country added later from a page
  const pageNames = listTopLevelPageNames(path.join(__dirname, "..", "pages", "[lang]", "[country]"));

  const manifest = { languageCodes, countrySlugs, defaultLang, pageNames };
  const outPath = path.join(__dirname, "..", "src", "lib", "localeManifest.generated.json");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2));
  console.log(`Wrote locale manifest: ${languageCodes.length} languages, ${countrySlugs.length} countries, default lang "${defaultLang}"`);
}

main().catch((err) => {
  console.error("Failed to generate locale manifest:", err.message);
  process.exit(1);
});
