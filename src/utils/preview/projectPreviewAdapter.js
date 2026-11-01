import { createMediaResolver, hasValue } from "./previewMedia.js";

const resolveCategory = (selectedCategory, categories = []) => {
  if (!selectedCategory) return null;
  return categories.find((category) => category?.id === selectedCategory?.id) || selectedCategory;
};

export const buildProjectPreview = ({
  projectFormData = {},
  mediaFormData = {},
  floorFormData = [],
  categories = [],
  selectedCategory = null,
  selectedLocationAddress = {},
  seoFormData = {},
  translations = [],
}) => {
  const { toUrl, revoke } = createMediaResolver();

  const data = {
    // The real id exists only after submit; a dash keeps the banner's "ID :" label from looking broken
    id: "—",
    slug_id: projectFormData.projectSlug || "",
    title: projectFormData.projectTitle || "",
    description: projectFormData.projectDescription || "",
    type: projectFormData.projectType || "",
    is_premium: Boolean(projectFormData.isPremiumProject),
    category: resolveCategory(selectedCategory, categories),
    city: selectedLocationAddress.city || "",
    state: selectedLocationAddress.state || "",
    country: selectedLocationAddress.country || "",
    latitude: selectedLocationAddress.latitude || "",
    longitude: selectedLocationAddress.longitude || "",
    location: selectedLocationAddress.formattedAddress || "",
    address: selectedLocationAddress.formattedAddress || "",
    // Project pages read the title image from `image` and gallery urls from `name`
    image: toUrl(mediaFormData.titleImage),
    gallery: (mediaFormData.galleryImages || [])
      .map((image) => ({ name: toUrl(image) }))
      .filter((image) => image.name),
    video_link: mediaFormData.videoType === "customVideo" ? toUrl(mediaFormData.customVideo) : mediaFormData.videoLink || "",
    video_type: mediaFormData.videoType || "",
    documents: (mediaFormData.documents || [])
      .map((doc) => ({ name: doc instanceof File ? doc.name : toUrl(doc) }))
      .filter((doc) => hasValue(doc.name)),
    plans: (floorFormData || [])
      .filter((floor) => floor?.floorTitle || floor?.floorImage)
      .map((floor, index) => ({
        id: `preview-floor-${index}`,
        title: floor.floorTitle,
        document: toUrl(floor.floorImage),
      })),
    seo: {
      metaTitle: seoFormData.metaTitle || "",
      metaKeywords: seoFormData.metaKeywords || "",
      metaDescription: seoFormData.metaDescription || "",
      ogImage: toUrl(seoFormData.ogImage),
      translations,
    },
  };

  return { data, revoke };
};

