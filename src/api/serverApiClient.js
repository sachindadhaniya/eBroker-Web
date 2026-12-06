import axios from "axios";

const url = process.env.NEXT_PUBLIC_API_URL;
const subUrl = process.env.NEXT_PUBLIC_END_POINT;

export const createServerApiClient = ({ locale, countryId, authToken } = {}) => {
  const timeoutMs = Number(process.env.SSR_API_TIMEOUT_MS) || 15000;
  const instance = axios.create({
    baseURL: `${url}${subUrl}`,
    timeout: timeoutMs,
  });

  if (locale) {
    instance.defaults.headers.common["Content-Language"] = locale;
  }
  if (countryId) {
    instance.defaults.headers.common["X-Country-Id"] = countryId;
  }
  if (authToken) {
    instance.defaults.headers.common["Authorization"] = `Bearer ${authToken}`;
  }

  return instance;
};
