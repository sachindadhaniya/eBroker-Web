import api from "./axiosMiddleware";

// Reuse the application's API host, bearer token, locale and workspace headers.
export async function portalGet(path, params = {}) {
  const response = await api.get(`v1/portal/${path}`, { params });
  if (response.data?.error)
    throw new Error(response.data.message || "Unable to load workspace data.");
  return response.data?.data;
}

export async function portalPost(path, values = {}) {
  const body = values instanceof FormData ? values : new FormData();
  if (!(values instanceof FormData)) {
    Object.entries(values).forEach(([key, value]) => {
      if (value !== undefined && value !== null) body.append(key, value);
    });
  }
  const response = await api.post(`v1/portal/${path}`, body);
  if (response.data?.error)
    throw new Error(response.data.message || "Unable to save changes.");
  return response.data?.data;
}

export async function portalPostRaw(path, values = {}) {
  const body = values instanceof FormData ? values : new FormData();
  if (!(values instanceof FormData)) {
    Object.entries(values).forEach(([key, value]) => {
      if (value !== undefined && value !== null) body.append(key, value);
    });
  }
  const response = await api.post(`v1/portal/${path}`, body);
  if (response.data?.error)
    throw new Error(response.data.message || "Unable to save changes.");
  return response.data;
}

// General v1 API helper for non-portal-prefixed endpoints (e.g. v1/builders/*, v1/agency/*, v1/mls/*)
export async function v1Get(path, params = {}) {
  const response = await api.get(`v1/${path}`, { params });
  if (response.data?.error)
    throw new Error(response.data.message || "Unable to load data.");
  return response.data?.data !== undefined ? response.data.data : response.data;
}

export async function v1Post(path, values = {}) {
  let payload = values;
  if (!(values instanceof FormData) && typeof values === "object") {
    const hasFile = Object.values(values).some(
      (v) => (typeof File !== "undefined" && v instanceof File) || (typeof Blob !== "undefined" && v instanceof Blob)
    );
    if (hasFile) {
      payload = new FormData();
      Object.entries(values).forEach(([key, value]) => {
        if (value !== undefined && value !== null) payload.append(key, value);
      });
    }
  }
  const response = await api.post(`v1/${path}`, payload);
  if (response.data?.error)
    throw new Error(response.data.message || "Unable to complete request.");
  return response.data?.data !== undefined ? response.data.data : response.data;
}

export async function v1Delete(path, params = {}) {
  const response = await api.delete(`v1/${path}`, { params });
  if (response.data?.error)
    throw new Error(response.data.message || "Unable to delete item.");
  return response.data?.data !== undefined ? response.data.data : response.data;
}

export const portalError = (error) =>
  error?.message || "Unable to connect. Please try again.";

