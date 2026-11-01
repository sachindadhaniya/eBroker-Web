import { hasValue } from "@/utils/preview/previewMedia";

const isFilled = (value) => hasValue(typeof value === "string" ? value.trim() : value);

// Counts what the AI draft can fill (never media), so the banner number matches what the user has to review
export const countFilledFields = ({
    propertyFormData = {},
    projectFormData = {},
    parameterFormData = {},
    facilityDistances = {},
    floorFormData = [],
    selectedLocationAddress = {},
    seoFormData = {},
} = {}) => {
    const values = [
        propertyFormData?.propertyTitle,
        propertyFormData?.propertyDescription,
        propertyFormData?.propertyPrice,
        projectFormData?.projectTitle,
        projectFormData?.projectDescription,
        projectFormData?.projectType,
        ...Object.values(parameterFormData || {}),
        ...Object.values(facilityDistances || {}),
        ...(floorFormData || []).map((floor) => floor?.floorTitle),
        selectedLocationAddress?.formattedAddress,
        selectedLocationAddress?.city,
        selectedLocationAddress?.state,
        selectedLocationAddress?.country,
        seoFormData?.metaTitle,
        seoFormData?.metaDescription,
        seoFormData?.metaKeywords,
    ];
    return values.filter(isFilled).length;
};
