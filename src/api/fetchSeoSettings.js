import axios from "axios";
import { GET_SEO_SETTINGS } from "./apiEndpoints";

// Raw-concatenated (not axios params) so a "+" in a page name like "more+pages" stays a literal "+" in the query string, as before.
// with_seo=1 returns only the meta fields; Content-Language makes the API resolve them for that language. An empty page fetches the homepage row.
export const fetchSeoSettings = async (page, lang, signal) => {
  const pageParam = page ? `page=${page}&` : "";
  try {
    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_API_URL}${process.env.NEXT_PUBLIC_END_POINT}${GET_SEO_SETTINGS}?${pageParam}with_seo=1`,
      { headers: { "Content-Language": lang }, signal },
    );
    return response.data;
  } catch (error) {
    if (!signal?.aborted) console.error("Error fetching SEO data:", error.message);
    return null;
  }
};
