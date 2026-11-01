// Language codes are two or three letters (en, ar, fil) while country slugs are usually whole words (united-kingdom). A static export can't know a language or country added after the build, so this shape is what tells the two apart in a short URL; a short country slug that fits it (uk, usa) added after the build keeps its explicit lang segment. Keep in sync with scripts/static-export-routing.js (a test checks it).
export const LANGUAGE_CODE_SHAPE = "[A-Za-z]{2,3}";

export const looksLikeLanguageCode = (segment) => new RegExp(`^${LANGUAGE_CODE_SHAPE}$`).test(segment || "");
