/**
 * Shared client-side helpers for Admin-managed dynamic verification/onboarding forms.
 * Mirrors Ebroker-Admin's App\Services\VerificationFormValidationService.
 */

const parseJsonObject = (raw) => {
  if (!raw) return null;
  if (typeof raw === "object" && !Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? parsed
        : null;
    } catch {
      return null;
    }
  }
  return null;
};

/**
 * Evaluate conditional_logic for a field against current form values keyed by field ID.
 */
export const isVerificationFieldVisible = (field, valuesById = {}) => {
  const logic = parseJsonObject(field?.conditional_logic);
  if (!logic || !logic.field_id) return true;

  const actual = valuesById[logic.field_id] ?? valuesById[String(logic.field_id)];
  const operator = logic.operator || "equals";
  const expected = logic.value ?? "";

  if (actual && typeof File !== "undefined" && actual instanceof File) {
    return operator === "not_empty";
  }

  const actualStr = Array.isArray(actual)
    ? actual.map(String).join(",")
    : String(actual ?? "").trim();
  const expectedStr = String(expected).trim();

  switch (operator) {
    case "not_empty":
      return actualStr.length > 0;
    case "not_equals":
      return actualStr.toLowerCase() !== expectedStr.toLowerCase();
    case "contains":
      return (
        expectedStr.length > 0 &&
        actualStr.toLowerCase().includes(expectedStr.toLowerCase())
      );
    default:
      return actualStr.toLowerCase() === expectedStr.toLowerCase();
  }
};

/**
 * Validate a single dynamic field value against is_required & validation_rules.
 * Returns an error string or null when valid.
 */
export const validateVerificationField = (field, value, valuesById = {}) => {
  if (!isVerificationFieldVisible(field, valuesById)) return null;

  const label = field?.translated_name || field?.name || "This field";
  const isRequired = Boolean(field?.is_required ?? field?.required);
  const isFile = typeof File !== "undefined" && value instanceof File;
  const isEmpty =
    value === null ||
    value === undefined ||
    (Array.isArray(value) ? value.length === 0 : !isFile && String(value).trim() === "");

  if (isRequired && isEmpty) {
    return `${label} is required.`;
  }
  if (isEmpty) return null;

  const rules = parseJsonObject(field?.validation_rules);
  if (!rules) return null;

  if (isFile) {
    if (rules.max_file_size_kb && value.size / 1024 > Number(rules.max_file_size_kb)) {
      return `${label} must not exceed ${rules.max_file_size_kb} KB.`;
    }
    if (Array.isArray(rules.allowed_mime_types) && rules.allowed_mime_types.length > 0) {
      const ext = (value.name.split(".").pop() || "").toLowerCase();
      const allowed = rules.allowed_mime_types.map((m) => String(m).toLowerCase());
      if (!allowed.includes(ext)) {
        return `${label} must be one of: ${allowed.join(", ")}.`;
      }
    }
    return null;
  }

  if (Array.isArray(value)) return null;

  const strVal = String(value).trim();
  const fieldType = String(field?.field_type || "text");

  if (fieldType === "number" && !Number.isNaN(Number(strVal))) {
    const num = Number(strVal);
    if (rules.min !== undefined && num < Number(rules.min)) {
      return `${label} must be at least ${rules.min}.`;
    }
    if (rules.max !== undefined && num > Number(rules.max)) {
      return `${label} must not exceed ${rules.max}.`;
    }
  } else {
    if (rules.min !== undefined && strVal.length < Number(rules.min)) {
      return `${label} must be at least ${rules.min} characters.`;
    }
    if (rules.max !== undefined && strVal.length > Number(rules.max)) {
      return `${label} must not exceed ${rules.max} characters.`;
    }
  }

  if (rules.regex) {
    try {
      const rawPattern = String(rules.regex);
      const match = rawPattern.match(/^\/(.+)\/([gimsuy]*)$/);
      const re = match ? new RegExp(match[1], match[2]) : new RegExp(rawPattern);
      if (!re.test(strVal)) {
        return `${label} format is invalid.`;
      }
    } catch {
      // Ignore invalid regex configured by admin rather than blocking user
    }
  }

  return null;
};

/**
 * Helper to derive UI props (placeholder, helpText, accept, colSpan) from field metadata.
 */
export const getVerificationFieldMeta = (field) => {
  const rules = parseJsonObject(field?.validation_rules);
  const accept =
    Array.isArray(rules?.allowed_mime_types) && rules.allowed_mime_types.length > 0
      ? rules.allowed_mime_types.map((m) => `.${String(m).replace(/^\./, "")}`).join(",")
      : undefined;

  return {
    placeholder: field?.placeholder || undefined,
    helpText: field?.help_text || null,
    defaultValue: field?.default_value ?? "",
    isHalfWidth: field?.field_width === "half",
    accept,
    maxFileSizeKb: rules?.max_file_size_kb ? Number(rules.max_file_size_kb) : null,
  };
};

/**
 * Local Indian KYC format validation mirroring KycFormatVerificationService.
 * Supported types: pan, gstin/gst, ifsc, aadhaar, rera.
 */
export const verifyKycFormatLocal = (type, value) => {
  const normalized = String(value ?? "").replace(/\s+/g, "").toUpperCase();
  const key = String(type ?? "").trim().toLowerCase();
  const patterns = {
    pan: /^[A-Z]{5}[0-9]{4}[A-Z]$/,
    gst: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
    gstin: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
    ifsc: /^[A-Z]{4}0[A-Z0-9]{6}$/,
    aadhaar: /^[2-9][0-9]{11}$/,
    rera: /^[A-Z0-9/\-]{6,40}$/,
  };
  const re = patterns[key];
  if (!re) return { valid: false, normalized, message: `Unsupported KYC type: ${key}` };
  const valid = re.test(normalized);
  return { valid, normalized, message: valid ? `Valid ${key.toUpperCase()} format.` : `Invalid ${key.toUpperCase()} format.` };
};
