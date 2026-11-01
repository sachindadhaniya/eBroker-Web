// Resolves any media entry the forms hold into a displayable URL; new uploads get a tracked blob URL so the overlay can release them
export const createMediaResolver = () => {
  const blobUrls = [];

  const toUrl = (item) => {
    if (!item) return "";
    if (typeof item === "string") return item;
    if (typeof File !== "undefined" && item instanceof File) {
      const url = URL.createObjectURL(item);
      blobUrls.push(url);
      return url;
    }
    // Saved entries expose their URL as url, file or name depending on the form
    return item.url || item.file || item.name || "";
  };

  const revoke = () => {
    blobUrls.splice(0).forEach((url) => URL.revokeObjectURL(url));
  };

  return { toUrl, revoke };
};

export const getFileExtension = (nameOrUrl) => {
  const clean = String(nameOrUrl || "").split("?")[0];
  return clean.includes(".") ? clean.split(".").pop().toLowerCase() : "";
};

export const hasValue = (value) =>
  value !== undefined && value !== null && value !== "" && !(Array.isArray(value) && value.length === 0);
