// Resolves a listing's display currency code from the nested property_currency object get-property/get-projects actually send, falling back to a flat currency_code field in case some endpoint sends that instead
export const getListingCurrencyCode = (item) => item?.property_currency?.code || item?.currency_code || undefined;

// Resolves a listing's display currency symbol the same way — nested property_currency first, then the flat currency_symbol field
export const getListingCurrencySymbol = (item) => item?.property_currency?.symbol || item?.currency_symbol || undefined;
