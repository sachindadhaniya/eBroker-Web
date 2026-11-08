import api from "./axiosMiddleware";

// Reuse the application's API host, bearer token, locale and workspace headers.
export async function portalGet(path, params = {}) {
  const response = await api.get(`v1/portal/${path}`, { params });
  if (response.data?.error)
    throw new Error(response.data.message || "Unable to load workspace data.");
  return response.data?.data;
}

export async function portalPost(path, values = {}) {
  const body = new FormData();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== null) body.append(key, String(value));
  });
  const response = await api.post(`v1/portal/${path}`, body);
  if (response.data?.error)
    throw new Error(response.data.message || "Unable to save changes.");
  return response.data?.data;
}

export async function portalPostRaw(path, values = {}) {
  const body = new FormData();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== null) body.append(key, String(value));
  });
  const response = await api.post(`v1/portal/${path}`, body);
  if (response.data?.error)
    throw new Error(response.data.message || "Unable to save changes.");
  return response.data;
}

export const portalError = (error) =>
  error?.message || "Unable to connect. Please try again.";
