import { GET_SEO_SETTINGS } from "./apiEndpoints";

export const fetchSeoMeta = async (serverApi) => {
  try {
    const response = await serverApi.get(GET_SEO_SETTINGS);
    return response.data;
  } catch (error) {
    console.error("Error fetching SEO data:", error);
    return null;
  }
};
