"use client";
import React, { useState, useEffect } from 'react';
import { useTranslation } from '@/components/context/TranslationContext';
import { Skeleton } from "@/components/ui/skeleton";
import { getCategoriesApi, getFacilitiesApi, getAddedPropertiesApi, updatePostPropertyApi, generateAIPropertyDescriptionApi, generateAIPropertyMetaDataApi, getPackagesApi, getPaymentSettingsApi } from '@/api/apiRoutes';
import api from '@/api/axiosMiddleware';
import { createDefaultPgData, buildPgPayload } from '@/components/forms/PgInventoryFields';
import toast from 'react-hot-toast';
import { generateSlug, isGeminiAiEnabled } from '@/utils/helperFunction';
import { getRequiredListingLanguage, getListingTextError, getListingTitleForLanguage } from '@/utils/listingCountryHelpers';
import { getFirstIncompletePropertyStep } from '@/utils/draftStepHelper';
import { checkPackageAvailable } from '@/utils/checkPackages/checkPackage';
import { PackageTypes } from '@/utils/checkPackages/packageTypes';
import PayAsYouGoModal from '@/components/modal/PayAsYouGoModal';
import PaymentSelectionModalWrapper from '@/components/modal/PaymentSelectionModalWrapper';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import FacilitiesComponent from '@/components/reusable-components/add-property/FacilitiesComponent';
import OutdoorFacilitiesComponent from '@/components/reusable-components/add-property/OutdoorFacilitiesComponent';
import LocationComponent from '@/components/reusable-components/add-property/LocationComponent';
import ImagesVideoTab from '@/components/reusable-components/add-property/ImagesVideoTab';
import SEODetailsTab from '@/components/reusable-components/add-property/SEODetailsTab';
import PropertyDetailsTab from '@/components/reusable-components/add-property/PropertyDetailsTab';
import Swal from 'sweetalert2';
import { FiArrowLeft, FiArrowRight, FiCheck, FiLock, FiSave } from 'react-icons/fi';
import PropertyListingPreview from "@/components/listing-preview/PropertyListingPreview";
import EditSectionModal from "@/components/listing-preview/EditSectionModal";
import PropertySectionEditor, { PROPERTY_SECTION_VALIDATION, PROPERTY_SECTION_TITLES } from "@/components/listing-preview/PropertySectionEditor";
import { validatePropertySection } from "@/utils/listing/sectionValidators";
import { useLocalizedNavigate } from "@/hooks/useLocalizedNavigate";

// Steps shown in the stepper but never opened while editing
const LOCKED_TABS = ["categories"];

const EditProperty = ({ params = [] }) => {
    const router = useRouter();
    const { push } = useLocalizedNavigate();
    const { lang, slug } = router?.query;
    // Get propertySlug from the params passed through UserRoot component
    const propertySlug = params?.[0] || (Array.isArray(slug) ? (slug.length > 1 ? slug[1] : slug[0]) : (typeof slug === 'string' ? (slug.includes('/') ? slug.split('/').filter(Boolean).pop() : slug) : null));
    const isUserRoute = router?.asPath?.includes("/user");
    const websettings = useSelector(state => state.WebSetting?.data);
    const userData = useSelector(state => state.User?.data);
    const languages = useSelector(state => state.LanguageSettings?.languages) || [];
    const activeLanguage = useSelector(state => state.LanguageSettings?.active_language);
    const defaultLanguage = useSelector(state => state.LanguageSettings?.default_language);
    const t = useTranslation();
    const [activeTab, setActiveTab] = useState("propertyDetails");
    const [editSection, setEditSection] = useState(null);
    const [, setIsCategoriesLoading] = useState(true);
    const [, setIsFetchingMore] = useState(false);
    const [categories, setCategories] = useState([]);
    const [, setHasMoreCategories] = useState(false);
    const limit = 12;
    const [offset, setOffset] = useState(0);
    const [facilities, setFacilities] = useState([]);
    const [showLoader, setShowLoader] = useState(false);
    // Which footer action is in flight — drives which button shows its own spinner
    // (Back/Save as draft/Continue all still disable together while any action runs).
    const [activeAction, setActiveAction] = useState(null); // 'draft' | 'submit' | null
    const [isLoading, setIsLoading] = useState(true);
    const [propertyId, setPropertyId] = useState(null);
    const [listingRequestStatus, setListingRequestStatus] = useState("");
    const [isRemoveOgImage, setIsRemoveOgImage] = useState(false);
    const [isDescriptionGenerating, setIsDescriptionGenerating] = useState(false);
    const [isMetaDataGenerating, setIsMetaDataGenerating] = useState(false);

    // Pay-as-you-go state — mirrors the renew-listing flow: if the package limit
    // is exceeded on final submit, offer a one-off pay-as-you-go payment instead
    // of just failing.
    const [showPayAsYouGoModal, setShowPayAsYouGoModal] = useState(false);
    const [payAsYouGoData, setPayAsYouGoData] = useState(null);
    const [paymentSettingsData, setPaymentSettingsData] = useState([]);
    const [showPaymentSelection, setShowPaymentSelection] = useState(false);
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [isCheckingPackage, setIsCheckingPackage] = useState(false);

    const isCustomVideoUpload = websettings?.show_direct_video_upload === "1";

    // Find the active language object from the languages array
    const activeLanguageObj = React.useMemo(() => {
        if (!activeLanguage || !languages.length) return null;
        return languages.find(lang => lang.code === activeLanguage) || null;
    }, [activeLanguage, languages]);

    const [selectedLanguage, setSelectedLanguage] = useState(activeLanguageObj || activeLanguage || "English");
    const [translations, setTranslations] = useState([]);
    const countries = useSelector(state => state.CountrySettings?.countries) || [];

    // Country the listing is published under — "all" is a transient sentinel until the
    // country list loads and the tab auto-selects a real country (no "All" option).
    // Initialized from the fetched property's country_id once loaded.
    const [listingCountry, setListingCountry] = useState("all");

    // Keep the selected language tab in sync when the site language changes
    // (e.g. via the header country switcher) while this tab is open.
    useEffect(() => {
        setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
    }, [activeLanguageObj, activeLanguage]);

    // Facility Distances Form State
    const [facilityDistances, setFacilityDistances] = useState({});

    // Category parameters form state
    const [parameterFormData, setParameterFormData] = useState({});

    // Property Details Form State
    const [selectedCategory, setSelectedCategory] = useState("");

    // Property Details Form State
    const [propertyFormData, setPropertyFormData] = useState({
        propertyType: "Sell",
        propertyTitle: "",
        propertySlug: "",
        propertyPrice: "",
        currency_id: "",
        propertyDescription: "",
        isPremiumProperty: false,
        rentDuration: ""
    });
    const [pgData, setPgData] = useState(() => createDefaultPgData());

    // Form data for Location
    const [selectedLocationAddress, setSelectedLocationAddress] = useState({
        city: "",
        state: "",
        country: "",
        area: "",
        society: "",
        pincode: "",
        landmark: "",
        formattedAddress: "",
        latitude: "",
        longitude: ""
    });

    // Form data for Media
    const [mediaFormData, setMediaFormData] = useState({
        titleImages: [],
        images3D: [],
        galleryImages: [],
        videoLink: "",
        documents: [],
        customVideo: "",
        videoType: "youtubeLink" // Default to youtubeLink
    });

    // Newly uploaded files form state
    const [newlyUploadedFiles, setNewlyUploadedFiles] = useState({
        titleImages: [],
        images3D: [],
        galleryImages: [],
        documents: [],
        ogImage: null,
    });

    // Form data for SEO
    const [seoFormData, setSeoFormData] = useState({
        metaTitle: "",
        metaDescription: "",
        metaKeywords: "",
        ogImage: null
    });

    const [removeGalleryImgsId, setRemoveGalleryImgsId] = useState(new Set());
    const [removeDocId, setRemoveDocId] = useState(new Set());
    const [isTitleImageChanged, setIsTitleImageChanged] = useState(false);
    const [isSeoImageChanged, setIsSeoImageChanged] = useState(false);
    const [shouldRemove3DImage, setShouldRemove3DImage] = useState(false);
    const [shouldRemoveVideo, setShouldRemoveVideo] = useState(false);

    // Synchronize listingCountry with propertyFormData.currency_id once countries load
    useEffect(() => {
        if (countries.length > 0 && listingCountry === "all" && propertyFormData.currency_id) {
            const matchedByCurrency = countries.find(
                (country) => country.currency_id === propertyFormData.currency_id
            );
            if (matchedByCurrency) {
                setListingCountry(matchedByCurrency);
            }
        }
    }, [countries, listingCountry, propertyFormData.currency_id]);

    const handleListingCountryChange = (country) => {
        setListingCountry(country);
        if (country?.currency_id) {
            setPropertyFormData((prev) => ({
                ...prev,
                currency_id: country.currency_id
            }));
        }
        // Old city/state/address belonged to the previous country — clear them
        // and re-focus the map on the newly picked country's center.
        setSelectedLocationAddress({
            city: "",
            state: "",
            country: "",
            area: "",
            society: "",
            pincode: "",
            landmark: "",
            formattedAddress: "",
            latitude: country?.latitude || "",
            longitude: country?.longitude || ""
        });
    };

    // Handler to update form fields
    const handleEditPropertyForm = (e, customName, customValue) => {
        if (customName && customValue !== undefined) {
            setPropertyFormData((prev) => ({
                ...prev,
                [customName]: customValue
            }));
            return;
        }

        const { name, value, type, checked } = e.target;
        setPropertyFormData((prev) => {
            const updated = {
                ...prev,
                [name]: type === "checkbox" ? checked : value
            };
            if (name === "propertyTitle" && !isEditingSlugManually) {
                updated.propertySlug = generateSlug(value);
            }
            return updated;
        });


        // Also sync the default language's title / description in the translations array
        if (name === "propertyTitle" || name === "propertyDescription") {
            const field = name === "propertyTitle" ? "title" : "description";
            const defaultLangObj = languages.find(l => l.code === defaultLanguage);
            if (defaultLangObj) {
                setTranslations(prev => {
                    const existingIndex = prev.findIndex(t => t.language_id === defaultLangObj.id);
                    if (existingIndex >= 0) {
                        const updated = [...prev];
                        updated[existingIndex] = {
                            ...updated[existingIndex],
                            [field]: value
                        };
                        return updated;
                    } else {
                        return [
                            ...prev,
                            {
                                language_id: defaultLangObj.id,
                                [field]: value
                            }
                        ];
                    }
                });
            }
        }
    };

    const [isEditingSlugManually, setIsEditingSlugManually] = useState(false);

    const handleMultiLangChange = (language, field, value) => {
        const langId = typeof language === 'object' ? language?.id : language;
        setTranslations(prevTranslations => {
            const existingIndex = prevTranslations.findIndex(t => t.language_id === langId);
            if (existingIndex >= 0) {
                const updatedTranslations = [...prevTranslations];
                updatedTranslations[existingIndex] = {
                    ...updatedTranslations[existingIndex],
                    [field]: value
                };
                return updatedTranslations;
            } else {
                return [
                    ...prevTranslations,
                    {
                        language_id: langId,
                        [field]: value
                    }
                ];
            }
        });
    };

    const handleEditSeoFormData = (e, customField, customValue) => {
        if (customField) {
            setSeoFormData(prev => ({
                ...prev,
                [customField]: customValue
            }));
        } else {
            const { name, value } = e.target;
            setSeoFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleSeoImageUpload = (file) => {
        setNewlyUploadedFiles(prev => ({
            ...prev,
            ogImage: file
        }));
        setIsSeoImageChanged(true);
        handleEditSeoFormData(null, "ogImage", file);
    };

    // react-dropzone always hands back an array of accepted files (even with
    // multiple:false), so `files` here is that array, not a single File.
    const handleNewFileUpload = (mediaType, files) => {
        // customVideo is a single value on mediaFormData (not one of the
        // array fields newlyUploadedFiles tracks) and isn't gated by a
        // separate "changed" flag — the payload already reads it straight
        // off mediaFormData.
        if (mediaType === 'customVideo') {
            setMediaFormData(prev => ({ ...prev, customVideo: files[0] }));
            return;
        }

        const isSingleFile = mediaType === 'titleImages' || mediaType === 'images3D';

        // ImagesVideoTab defers the preview update to us entirely once
        // isEditing+handleNewFileUpload are both set — it no longer calls
        // setMediaFormData itself in that branch.
        setMediaFormData(prev => ({
            ...prev,
            [mediaType]: isSingleFile ? files : [...(prev[mediaType] || []), ...files],
        }));

        setNewlyUploadedFiles(prev => ({
            ...prev,
            [mediaType]: isSingleFile ? files : [...(prev[mediaType] || []), ...files],
        }));

        if (mediaType === 'titleImages') {
            setIsTitleImageChanged(true);
        } else if (mediaType === 'images3D') {
            setShouldRemove3DImage(false);
        }
    };

    const handleCheckRequiredFields = (currentTab, nextTab) => {
        const tabOrder = ["categories", "location", "propertyDetails", "imagesVideo", "facilities", "outdoorFacilities", "seoSettings", "preview"];
        const currentIndex = tabOrder.indexOf(currentTab);
        const nextIndex = tabOrder.indexOf(nextTab);

        // Allow backward navigation without validation
        if (nextTab && nextIndex < currentIndex) {
            setActiveTab(nextTab);
            return true;
        }

        let missingFields = false;

        const tabsToValidate = nextTab
            ? tabOrder.slice(currentIndex, nextIndex)
            : [currentTab];

        for (const tabToValidate of tabsToValidate) {
            if (missingFields) break;

            switch (tabToValidate) {
                case "categories":
                    if (!selectedCategory) {
                        toast.error(t("pleaseSelectCategory"));
                        missingFields = true;
                        break;
                    }
                    break;

                case "propertyDetails":
                    if (!listingCountry || listingCountry === "all" || !listingCountry?.id) {
                        toast.error(t("pleaseSelectCountry") || t("countryIsRequired") || "Please select a country");
                        missingFields = true;
                        break;
                    }

                    if (!propertyFormData.propertyPrice) {
                        toast.error(t("propertyPriceRequired"));
                        missingFields = true;
                        break;
                    }

                    if (!propertyFormData.currency_id) {
                        toast.error(t("currencyRequired"));
                        missingFields = true;
                        break;
                    }

                    if (propertyFormData.propertyType === "Rent" && !propertyFormData.rentDuration) {
                        toast.error(t("rentDurationRequired"));
                        missingFields = true;
                        break;
                    }

                    {
                        const requiredLanguage = getRequiredListingLanguage({ listingCountry, languages, defaultLanguageCode: defaultLanguage });
                        const textError = getListingTextError({
                            t,
                            requiredLanguage,
                            defaultLanguageCode: defaultLanguage,
                            plainTitle: propertyFormData.propertyTitle,
                            plainDescription: propertyFormData.propertyDescription,
                            translations
                        });
                        if (textError) {
                            // The missing text is in the required language, so open that pill
                            if (requiredLanguage) setSelectedLanguage(requiredLanguage);
                            toast.error(textError);
                            missingFields = true;
                            break;
                        }
                    }
                    break;

                case "imagesVideo":
                    if (!mediaFormData.titleImages || mediaFormData.titleImages.length === 0) {
                        toast.error(t("titleImageRequired"));
                        missingFields = true;
                        break;
                    }
                    break;

                case "facilities":
                    if (selectedCategory && categories.length > 0) {
                        const category = categories.find(cat => cat.id === selectedCategory?.id);
                        if (category && category.parameter_types) {
                            let requiredParameters = [];
                            if (typeof category.parameter_types === "object") {
                                requiredParameters = Object.values(category.parameter_types).filter(param => param.is_required === 1);
                            } else {
                                requiredParameters = category.parameter_types.filter(param => param.is_required === 1);
                            }
                            for (const param of requiredParameters) {
                                const value = parameterFormData[param.id];
                                if (value === undefined || value === '' || value === null) {
                                    toast.error(`${t("pleaseFillRequiredField")} ${param.name}`);
                                    missingFields = true;
                                    break;
                                }
                            }
                        }
                    }
                    break;

                case "outdoorFacilities":
                    if (facilities.length > 0) {
                        const requiredFacilities = facilities.filter(facility => facility.is_required === 1);

                        for (const facility of requiredFacilities) {
                            const distance = facilityDistances[facility.id];
                            if (distance === undefined || distance === '' || distance === null) {
                                toast.error(`${t("distanceFor")} ${facility.name} ${t("isRequired")}`);
                                missingFields = true;
                                break;
                            }
                        }
                    }
                    break;

                case "location":
                    if (!selectedLocationAddress.city) {
                        toast.error(t("cityIsRequired"));
                        missingFields = true;
                        break;
                    }
                    if (!selectedLocationAddress.state) {
                        toast.error(t("stateIsRequired"));
                        missingFields = true;
                        break;
                    }
                    if (!selectedLocationAddress.country) {
                        toast.error(t("countryIsRequired"));
                        missingFields = true;
                        break;
                    }
                    if (!selectedLocationAddress.formattedAddress) {
                        toast.error(t("addressIsRequired"));
                        missingFields = true;
                        break;
                    }
                    if (!selectedLocationAddress.latitude || !selectedLocationAddress.longitude) {
                        toast.error(t("locationCoordinatesRequired"));
                        missingFields = true;
                        break;
                    }
                    break;

                default:
                    break;
            }
        }

        // Handle final submission when on the preview tab and nextTab is null
        if (!missingFields && currentTab === "preview" && nextTab === null) {
            handleSubmitWithPackageCheck();
            return;
        }

        // Navigate to next tab if validation passed
        if (!missingFields && nextTab) {
            setActiveTab(nextTab);
            setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
            return true;
        }
        return false;
    };

    // The plain title is empty when the text lives only in the country's language, so fall back to the selected, then the required, language
    const getAnyListingTitle = () => {
        const titleFor = (language) => getListingTitleForLanguage({ language, defaultLanguageCode: defaultLanguage, plainTitle: propertyFormData.propertyTitle, translations });
        const requiredLanguage = getRequiredListingLanguage({ listingCountry, languages, defaultLanguageCode: defaultLanguage });
        return titleFor(selectedLanguage) || propertyFormData.propertyTitle?.trim() || titleFor(requiredLanguage);
    };

    const handleFetchCategories = async (currentOffset = 0, isInitial = false) => {
        if (isInitial) {
            setIsCategoriesLoading(true);
            setOffset(0);
        } else {
            setIsFetchingMore(true);
        }

        try {
            const res = await getCategoriesApi({ limit, offset: currentOffset, passHasProperty: false });

            if (isInitial) {
                setCategories(res.data || []);
            } else {
                setCategories(prev => [...prev, ...(res.data || [])]);
            }

            setHasMoreCategories((res.data || []).length >= limit);
        } catch (error) {
            console.error("Failed to fetch categories:", error);
        } finally {
            setIsCategoriesLoading(false);
            setIsFetchingMore(false);
        }
    };

    const handleFetchFacilities = async () => {
        try {
            const res = await getFacilitiesApi();
            setFacilities(res.data || []);
        } catch (error) {
            console.error("Failed to fetch facilities:", error);
        }
    };

    // Fetch property details using slug
    const handleFetchPropertyDetails = async () => {
        if (!slug && !propertySlug) return;

        try {
            setIsLoading(true);
            const response = await getAddedPropertiesApi({ slug_id: propertySlug || slug });

            if (response && response.data && response.data.length > 0) {
                const propertyData = response.data[0];

                setPropertyId(propertyData.id);
                setSelectedCategory(propertyData.category);
                setListingRequestStatus(propertyData.request_status || "");

                const parsedPropertyFormData = {
                    propertyType: (String(propertyData.property_type).toLowerCase() === "rent" || propertyData.property_type === 1 || propertyData.property_type === "1") ? "Rent" : "Sell",
                    listing_type_id: propertyData.listing_type_id ?? propertyData.listing_type?.id ?? "",
                    listing_type: typeof propertyData.listing_type === "object" ? (propertyData.listing_type?.slug || "") : (propertyData.listing_type || ""),
                    propertyTitle: propertyData.title || "",
                    propertySlug: propertyData.slug_id || "",
                    propertyPrice: propertyData.price || "",
                    currency_id: propertyData.currency_id || "",
                    propertyDescription: propertyData.description || "",
                    isPremiumProperty: propertyData.is_premium === true,
                    rentDuration: propertyData.rentduration || ""
                };
                setPropertyFormData(parsedPropertyFormData);

                const isLoadedPg =
                    Boolean(propertyData.listing_type?.enable_pg_inventory) ||
                    Boolean(propertyData.pg_summary?.is_pg) ||
                    String(parsedPropertyFormData.listing_type || '').toLowerCase() === 'pg';
                if (isLoadedPg && propertyData.id) {
                    api.get(`v1/properties/${propertyData.id}/pg-inventory`)
                        .then((pgRes) => {
                            if (pgRes?.data && !pgRes.data.error && pgRes.data.data) {
                                setPgData(createDefaultPgData(pgRes.data.data));
                            }
                        })
                        .catch(() => {
                            // Keep default PG state if inventory endpoint has no record yet
                        });
                }

                const matchedListingCountry = propertyData.country_id
                    ? countries.find(country => country.id === propertyData.country_id)
                    : null;
                if (matchedListingCountry) {
                    setListingCountry(matchedListingCountry);
                }

                let mappedTranslations = [];
                if (propertyData.translations && Array.isArray(propertyData.translations)) {
                    const translationsByLanguage = {};

                    propertyData.translations.forEach(item => {
                        const langId = item.language_id;
                        if (!langId) return;

                        if (!translationsByLanguage[langId]) {
                            translationsByLanguage[langId] = {
                                language_id: langId,
                                title: "",
                                description: "",
                                title_translation_id: "",
                                description_translation_id: "",
                                metaTitle: "",
                                metaDescription: "",
                                metaKeywords: "",
                                meta_title_translation_id: "",
                                meta_description_translation_id: "",
                                meta_keywords_translation_id: ""
                            };
                        }

                        if (item.title !== undefined || item.description !== undefined) {
                            if (item.title !== undefined) translationsByLanguage[langId].title = item.title || "";
                            if (item.description !== undefined) translationsByLanguage[langId].description = item.description || "";
                            if (item.title_translation_id) translationsByLanguage[langId].title_translation_id = item.title_translation_id;
                            if (item.description_translation_id) translationsByLanguage[langId].description_translation_id = item.description_translation_id;
                        }

                        if (item.key === "title" || item.field_type === "title") {
                            translationsByLanguage[langId].title = item.value || "";
                            translationsByLanguage[langId].title_translation_id = item.id || "";
                        } else if (item.key === "description" || item.field_type === "description") {
                            translationsByLanguage[langId].description = item.value || "";
                            translationsByLanguage[langId].description_translation_id = item.id || "";
                        }

                        // Meta fields arrive either flat (meta_title) or as key/value rows
                        [["meta_title", "metaTitle"], ["meta_description", "metaDescription"], ["meta_keywords", "metaKeywords"]].forEach(([apiKey, stateKey]) => {
                            if (item[apiKey] !== undefined) translationsByLanguage[langId][stateKey] = item[apiKey] || "";
                            if (item[`${apiKey}_translation_id`]) translationsByLanguage[langId][`${apiKey}_translation_id`] = item[`${apiKey}_translation_id`];
                            if (item.key === apiKey || item.field_type === apiKey) {
                                translationsByLanguage[langId][stateKey] = item.value || "";
                                translationsByLanguage[langId][`${apiKey}_translation_id`] = item.id || "";
                            }
                        });
                    });

                    mappedTranslations = Object.values(translationsByLanguage);
                    setTranslations(mappedTranslations);
                }

                const parsedLocationData = {
                    city: propertyData.city || "",
                    state: propertyData.state || "",
                    country: propertyData.country || "",
                    area: propertyData.area || "",
                    society: propertyData.society || "",
                    project_suggestion_id: propertyData.project_suggestion_id || null,
                    location_society_id: propertyData.location_society_id || null,
                    pincode: propertyData.pincode || "",
                    landmark: propertyData.landmark || "",
                    formattedAddress: propertyData.address || "",
                    latitude: propertyData.latitude || "",
                    longitude: propertyData.longitude || ""
                };
                setSelectedLocationAddress(parsedLocationData);

                const videoTypeMap = { 1: 'youtubeLink', 2: 'vimeoLink', 0: 'customVideo' };
                const rawVideoType = propertyData.video_type;
                let resolvedVideoType = "youtubeLink";

                if (propertyData.custom_video) {
                    resolvedVideoType = "customVideo";
                } else if (propertyData.video_link) {
                    if (rawVideoType !== undefined && rawVideoType !== null && rawVideoType !== "") {
                        resolvedVideoType = videoTypeMap[Number(rawVideoType)] || "youtubeLink";
                    } else {
                        resolvedVideoType = "youtubeLink";
                    }
                } else if (rawVideoType !== undefined && rawVideoType !== null && rawVideoType !== "") {
                    resolvedVideoType = videoTypeMap[Number(rawVideoType)] || "youtubeLink";
                }

                const parsedMediaFormData = {
                    titleImages: propertyData.title_image ? [{
                        url: propertyData.title_image,
                        name: "Title Image",
                        isExisting: true
                    }] : [],
                    images3D: propertyData.three_d_image ? [{
                        url: propertyData.three_d_image,
                        name: "3D Image",
                        isExisting: true
                    }] : [],
                    galleryImages: propertyData.gallery ? propertyData.gallery.map(img => ({
                        url: img.image,
                        id: img.id,
                        name: `Gallery Image ${img.id}`,
                        isExisting: true
                    })) : [],
                    videoLink: propertyData.video_link || "",
                    documents: propertyData.documents ? propertyData.documents.map(doc => ({
                        file: doc.file,
                        id: doc.id,
                        name: `Document ${doc.id}`,
                        isExisting: true
                    })) : [],
                    customVideo: propertyData.custom_video || "",
                    videoType: resolvedVideoType
                };
                setMediaFormData(parsedMediaFormData);

                setSeoFormData({
                    metaTitle: propertyData.meta_title || "",
                    metaDescription: propertyData.meta_description || "",
                    metaKeywords: propertyData.meta_keywords || "",
                    ogImage: propertyData.meta_image || null
                });

                const parameterData = {};
                if (propertyData.parameters && Array.isArray(propertyData.parameters)) {
                    propertyData.parameters.forEach(param => {
                        parameterData[param.id] = param.value;
                    });
                    setParameterFormData(parameterData);
                }

                const distanceData = {};
                if (propertyData.assign_facilities && Array.isArray(propertyData.assign_facilities)) {
                    propertyData.assign_facilities.forEach(facility => {
                        distanceData[facility.facility_id] = facility.distance;
                    });
                    setFacilityDistances(distanceData);
                }
                let categoriesForStepCheck = categories;
                if (!categoriesForStepCheck || categoriesForStepCheck.length === 0) {
                    try {
                        const categoriesRes = await getCategoriesApi({ limit, offset: 0, passHasProperty: false });
                        categoriesForStepCheck = categoriesRes.data || [];
                    } catch (error) {
                        console.error("Failed to fetch categories for step check:", error);
                    }
                }

                // Determine and set the first incomplete step
                const initialStep = getFirstIncompletePropertyStep({
                    propertyData,
                    selectedCategory: propertyData.category,
                    categories: categoriesForStepCheck,
                    facilities,
                    propertyFormData: parsedPropertyFormData,
                    mediaFormData: parsedMediaFormData,
                    parameterFormData: parameterData,
                    facilityDistances: distanceData,
                    selectedLocationAddress: parsedLocationData,
                    translations: mappedTranslations,
                    listingCountry: matchedListingCountry || "all",
                    languages,
                    defaultLanguage,
                    countries,
                    isDraft: propertyData.request_status === "draft"
                });
                setActiveTab(initialStep);
            } else {
                toast.error(t("propertyNotFound"));
            }
        } catch (error) {
            console.error("Error fetching property details:", error);
            toast.error(t("somethingWentWrong"));
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        handleFetchCategories(0, true);
        handleFetchFacilities();
    }, []);

    useEffect(() => {
        if (slug || propertySlug) {
            handleFetchPropertyDetails();
        }
    }, [slug, propertySlug]);

    useEffect(() => {
        if (translations.length > 0 && !selectedLanguage) {
            setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
        }
    }, [translations, activeLanguageObj, activeLanguage, selectedLanguage]);

    // Payment settings for the pay-as-you-go flow
    useEffect(() => {
        const fetchPaymentSettings = async () => {
            try {
                const res = await getPaymentSettingsApi();
                if (!res?.error) setPaymentSettingsData(res?.data || []);
            } catch (err) {
                console.error("Error fetching payment settings:", err);
            }
        };
        fetchPaymentSettings();
    }, []);

    const clearPayAsYouGoFlow = () => {
        setShowPayAsYouGoModal(false);
        setShowPaymentSelection(false);
        setPayAsYouGoData(null);
    };

    const openPayAsYouGoFlow = async () => {
        let payAsYouGoList = [];
        try {
            const packagesRes = await getPackagesApi();
            payAsYouGoList = packagesRes?.pay_as_you_go || [];
            const propertyPayAsYouGo = payAsYouGoList.find(
                (item) => item.type === "property" && item.status === 1
            );
            setPayAsYouGoData(propertyPayAsYouGo || null);
        } catch (err) {
            console.error("Error fetching pay as you go data:", err);
            setPayAsYouGoData(null);
        }

        // Pay-as-you-go is a user-only flow; agents don't have it, so send them
        // to buy a package instead of surfacing this modal.
        if (payAsYouGoList?.length !== 0 && isUserRoute) {
            setShowPayAsYouGoModal(true);
        } else {
            setShowPayAsYouGoModal(false);
            push(isUserRoute ? `/subscription-plan` : `/agent/packages`);
        }
    };

    // Same as the renew-listing flow: check package availability before the real
    // submit, and if the limit is exceeded, offer a pay-as-you-go payment instead
    // of just failing.
    const handleSubmitWithPackageCheck = async () => {
        if (isCheckingPackage) return;
        setIsCheckingPackage(true);
        try {
            const isAvailable = await checkPackageAvailable(PackageTypes.PROPERTY_LIST);
            if (isAvailable) {
                handleEditProperty();
                return;
            }
            await openPayAsYouGoFlow();
        } catch (error) {
            console.error("Error checking package:", error);
            toast.error(t("somethingWentWrong"));
        } finally {
            setIsCheckingPackage(false);
        }
    };

    const handlePayAsYouGoPaymentSuccess = async () => {
        clearPayAsYouGoFlow();
        handleEditProperty();
    };

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [activeTab]);

    // Only a real move resets the language; after a failed check the agent stays on the pill they were editing
    const handleTabChange = (value) => {
        if (LOCKED_TABS.includes(value)) {
            toast.error(t("categoryLockedWhenEditing"));
            return;
        }
        if (handleCheckRequiredFields(activeTab, value)) {
            setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
        }
    };

    const getValidationCtx = () => ({
        t,
        listingCountry,
        propertyFormData,
        translations,
        languages,
        defaultLanguage,
        selectedCategory,
        categories,
        parameterFormData,
        facilities,
        facilityDistances,
        selectedLocationAddress,
        mediaFormData
    });

    // The preview's section sheet only closes once that section passes the same checks as its step
    const handleModalDone = () => {
        const message = validatePropertySection(PROPERTY_SECTION_VALIDATION[editSection], getValidationCtx());
        if (message) {
            toast.error(message);
            return;
        }
        setEditSection(null);
    };

    const previewFormState = {
        propertyFormData,
        mediaFormData,
        parameterFormData,
        facilityDistances,
        facilities,
        categories,
        selectedCategory,
        selectedLocationAddress,
        seoFormData,
        translations,
    };

    const handleEditDistanceChange = (facilityId, value) => {
        const parsedValue = parseFloat(value);
        const newValue = isNaN(parsedValue) || parsedValue < 0 ? 0 : parsedValue;

        setFacilityDistances(prev => ({
            ...prev,
            [facilityId]: newValue
        }));
    };

    const handleEditLocationSelect = (address) => {
        setSelectedLocationAddress(prev => ({
            ...prev,
            city: address.city || prev.city,
            state: address.state || prev.state,
            country: address.country || prev.country,
            formattedAddress: address.formattedAddress || prev.formattedAddress,
            latitude: address.latitude || address.lat || prev.latitude,
            longitude: address.longitude || address.lng || prev.longitude
        }));
    };

    const handleRemoveMedia = (mediaType, index) => {
        const file = mediaFormData[mediaType][index];

        if (mediaType === 'galleryImages' && (file.id || file.isExisting)) {
            if (file.id) {
                setRemoveGalleryImgsId(prev => new Set([...prev, file.id]));
            }
        } else if (mediaType === 'documents' && (file.id || file.isExisting)) {
            if (file.id) {
                setRemoveDocId(prev => new Set([...prev, file.id]));
            }
        } else if (mediaType === 'images3D') {
            setShouldRemove3DImage(true);
        } else if (mediaType === 'titleImages') {
            setIsTitleImageChanged(true);
        }

        setMediaFormData(prev => {
            const updatedMedia = [...prev[mediaType]];
            updatedMedia.splice(index, 1);
            return {
                ...prev,
                [mediaType]: updatedMedia
            };
        });

        if (!file.isExisting) {
            setNewlyUploadedFiles(prev => {
                const updatedNewFiles = [...(prev[mediaType] || [])];
                const fileToRemove = prev[mediaType]?.find(f =>
                    f.name === file.name && f.size === file.size && f.lastModified === file.lastModified
                );
                if (fileToRemove) {
                    const newFileIndex = prev[mediaType].indexOf(fileToRemove);
                    if (newFileIndex > -1) {
                        updatedNewFiles.splice(newFileIndex, 1);
                    }
                }
                return {
                    ...prev,
                    [mediaType]: mediaType === 'titleImages' || mediaType === 'images3D'
                        ? []
                        : updatedNewFiles
                };
            });
        }
    };

    const handleRemoveGalleryImages = (index, id) => {
        const file = mediaFormData.galleryImages[index];

        setMediaFormData((prevState) => {
            const newGalleryImages = [...prevState.galleryImages];
            newGalleryImages.splice(index, 1);
            return {
                ...prevState,
                galleryImages: newGalleryImages,
            };
        });

        if (file?.id || id) {
            setRemoveGalleryImgsId((prevIds) => new Set([...prevIds, file?.id || id]));
        }

        if (!file?.isExisting) {
            setNewlyUploadedFiles(prev => {
                const updatedNewFiles = [...(prev.galleryImages || [])];
                const fileToRemove = prev.galleryImages?.find(f =>
                    f.name === file.name && f.size === file.size && f.lastModified === file.lastModified
                );
                if (fileToRemove) {
                    const newFileIndex = prev.galleryImages.indexOf(fileToRemove);
                    if (newFileIndex > -1) {
                        updatedNewFiles.splice(newFileIndex, 1);
                    }
                }
                return {
                    ...prev,
                    galleryImages: updatedNewFiles
                };
            });
        }
    };

    const handleRemoveDocuments = (index, docId) => {
        const file = mediaFormData.documents[index];

        setMediaFormData((prevState) => {
            const newDocuments = [...prevState.documents];
            newDocuments.splice(index, 1);
            return {
                ...prevState,
                documents: newDocuments,
            };
        });

        if (file?.id || docId) {
            setRemoveDocId((prevIds) => new Set([...prevIds, file?.id || docId]));
        }

        if (!file?.isExisting) {
            setNewlyUploadedFiles(prev => {
                const updatedNewFiles = [...(prev.documents || [])];
                const fileToRemove = prev.documents?.find(f =>
                    f.name === file.name && f.size === file.size && f.lastModified === file.lastModified
                );
                if (fileToRemove) {
                    const newFileIndex = prev.documents.indexOf(fileToRemove);
                    if (newFileIndex > -1) {
                        updatedNewFiles.splice(newFileIndex, 1);
                    }
                }
                return {
                    ...prev,
                    documents: updatedNewFiles
                };
            });
        }
    };

    const handleEditProperty = async (e, options = {}) => {
        if (e) e.preventDefault();
        const { isDraft = false } = options;
        setShowLoader(true);
        setActiveAction(isDraft ? "draft" : "submit");

        try {
            if (isDraft) {
                if (!selectedCategory || !selectedCategory.id) {
                    toast.error(t("pleaseSelectCategory"));
                    setShowLoader(false);
                    setActiveAction(null);
                    return false;
                }
                if (!getAnyListingTitle()) {
                    toast.error(t("propertyTitleRequired"));
                    setShowLoader(false);
                    setActiveAction(null);
                    return false;
                }
            }
            if (websettings?.demo_mode && userData?.is_demo_user) {
                Swal.fire({
                    title: t("opps"),
                    text: t("notAllowdDemo"),
                    icon: "warning",
                    showCancelButton: false,
                    customClass: {
                        confirmButton: "Swal-confirm-buttons",
                        cancelButton: "Swal-cancel-buttons",
                    },
                    confirmButtonText: t("ok"),
                });
                return false;
            }

            const formattedTranslations = translations.map((translation) => ({
                title: {
                    translation_id: translation.title_translation_id || "",
                    language_id: translation.language_id,
                    value: translation.title || ""
                },
                description: {
                    translation_id: translation.description_translation_id || "",
                    language_id: translation.language_id,
                    value: translation.description || ""
                },
                meta_title: {
                    translation_id: translation.meta_title_translation_id || "",
                    language_id: translation.language_id,
                    value: translation.metaTitle || ""
                },
                meta_description: {
                    translation_id: translation.meta_description_translation_id || "",
                    language_id: translation.language_id,
                    value: translation.metaDescription || ""
                },
                meta_keywords: {
                    translation_id: translation.meta_keywords_translation_id || "",
                    language_id: translation.language_id,
                    value: translation.metaKeywords || ""
                }
            }));

            const parameters = [];
            const facilitiesList = [];

            for (const [key, value] of Object.entries(parameterFormData)) {
                parameters.push({
                    parameter_id: key,
                    value: value,
                });
            }

            for (const [key, value] of Object.entries(facilityDistances)) {
                facilitiesList.push({
                    facility_id: key,
                    distance: value,
                });
            }

            const threeDImage = newlyUploadedFiles.images3D.length > 0 ? newlyUploadedFiles.images3D[0] : "";
            const galleryImages = newlyUploadedFiles.galleryImages.length > 0 ? newlyUploadedFiles.galleryImages : "";
            const titleImage = (isTitleImageChanged && newlyUploadedFiles.titleImages.length > 0) ? newlyUploadedFiles.titleImages[0] : "";
            const ogImages = (isSeoImageChanged && newlyUploadedFiles.ogImage) ? newlyUploadedFiles.ogImage : "";

            const removeGalleryArray = Array.from(removeGalleryImgsId);
            const removeDocArray = Array.from(removeDocId);
            const removeOgImage = isRemoveOgImage ? 1 : "";
            const isUntouchedCustomVideo = mediaFormData.videoType === 'customVideo' && !mediaFormData.customVideo && !mediaFormData.videoLink && !shouldRemoveVideo;
            const resolvedSubmitVideoType = mediaFormData.customVideo
                ? "customVideo"
                : (mediaFormData.videoType === "vimeoLink" ? "vimeoLink" : "youtubeLink");
            const newDocuments = newlyUploadedFiles.documents || [];
            const shouldRemoveThreeDImage = shouldRemove3DImage ? 1 : "";

            // Real coordinates only ever come from an actual place selection or
            // map-pin drag (handleEditLocationSelect) — free-typed city/state/
            // address text alone (no coordinates) is an incomplete, unconfirmed
            // location and must not be sent as if the user picked one.
            const hasUserLocation = Boolean(
                selectedLocationAddress.latitude &&
                selectedLocationAddress.longitude &&
                (selectedLocationAddress.formattedAddress?.trim() ||
                    selectedLocationAddress.city?.trim() ||
                    selectedLocationAddress.state?.trim())
            );

            const data = {
                id: propertyId,
                action_type: "0",
                slug_id: propertyFormData.propertySlug,
                title: propertyFormData.propertyTitle,
                description: propertyFormData.propertyDescription,
                price: propertyFormData.propertyPrice,
                currency_id: propertyFormData.currency_id,
                ...(listingCountry && listingCountry !== "all" ? { country_id: listingCountry.id } : {}),
                category_id: selectedCategory?.id,
                property_type: propertyFormData.propertyType?.toLowerCase() === "sell" ? "0" : "1",
                ...(propertyFormData.listing_type_id ? { listing_type_id: propertyFormData.listing_type_id } : {}),
                ...(propertyFormData.listing_type ? { listing_type: propertyFormData.listing_type } : {}),
                rentduration: propertyFormData.rentDuration ? propertyFormData.rentDuration : "",
                is_premium: propertyFormData.isPremiumProperty,
                city: hasUserLocation ? selectedLocationAddress.city : "",
                state: hasUserLocation ? selectedLocationAddress.state : "",
                country: hasUserLocation ? selectedLocationAddress.country : "",
                area: hasUserLocation ? selectedLocationAddress.area : "",
                society: hasUserLocation ? selectedLocationAddress.society : "",
                project_suggestion_id: selectedLocationAddress.project_suggestion_id || "",
                location_society_id: selectedLocationAddress.location_society_id || "",
                pincode: hasUserLocation ? selectedLocationAddress.pincode : "",
                landmark: hasUserLocation ? selectedLocationAddress.landmark : "",
                latitude: hasUserLocation && selectedLocationAddress.latitude ? selectedLocationAddress.latitude : "",
                longitude: hasUserLocation && selectedLocationAddress.longitude ? selectedLocationAddress.longitude : "",
                address: hasUserLocation ? selectedLocationAddress.formattedAddress : "",
                client_address: hasUserLocation ? (userData?.address || "") : "",
                parameters: parameters,
                facilities: facilitiesList,
                title_image: titleImage,
                three_d_image: threeDImage,
                gallery_images: galleryImages,
                ...(!shouldRemoveVideo && !isUntouchedCustomVideo ? {
                    video_link: mediaFormData.videoLink || "",
                    custom_video: mediaFormData.customVideo || "",
                    ...(mediaFormData.videoLink || mediaFormData.customVideo
                        ? { video_type: resolvedSubmitVideoType }
                        : {}),
                } : {}),
                meta_title: seoFormData.metaTitle,
                meta_description: seoFormData.metaDescription,
                meta_keywords: seoFormData.metaKeywords,
                meta_image: ogImages,
                documents: newDocuments,
                remove_gallery_images: removeGalleryArray,
                remove_documents: removeDocArray,
                remove_three_d_image: shouldRemoveThreeDImage,
                translations: formattedTranslations,
                remove_meta_image: removeOgImage,
                ...(shouldRemoveVideo && { remove_video: 1 }),
                is_draft: isDraft,
            };

            const response = await updatePostPropertyApi(data);

            if (response && !response.error) {
                const isPgSelected =
                    Boolean(propertyFormData.enable_pg_inventory) ||
                    String(propertyFormData.listing_type || '').toLowerCase() === 'pg';
                const targetId = propertyData?.id || response?.data?.id;
                if (isPgSelected && targetId) {
                    const pgPayload = buildPgPayload(pgData);
                    if (pgPayload) {
                        try {
                            await api.post(`v1/properties/${targetId}/pg-inventory`, pgPayload);
                        } catch (pgErr) {
                            toast.error(
                                pgErr?.response?.data?.message ||
                                'Property updated, but PG bed inventory could not be saved. You can update it from the property details page.'
                            );
                        }
                    }
                }
                toast.success(t(response?.message) || (isDraft ? t("propertySavedAsDraft") : t("propertyUpdatedSuccessfully")));
                push(isUserRoute ? `/user/listings?tab=properties` : `/agent/properties`);
            } else {
                toast.error(t(response?.message) || t("somethingWentWrong"));
            }
        } catch (error) {
            toast.error(t(error?.message) || t("somethingWentWrong"));
            console.error("Error updating property:", error);
        } finally {
            setShowLoader(false);
            setActiveAction(null);
        }
    };

    const handleLoadMoreCategories = async () => {
        const newOffset = offset + limit;
        setOffset(newOffset);
        await handleFetchCategories(newOffset, false);
    };

    const handleGenerateAIDescription = async () => {
        if (!isGeminiAiEnabled(websettings)) return;
        const currentTitle = translations.find(tr => tr.language_id === selectedLanguage?.id)?.title || propertyFormData.propertyTitle || "";
        if (!currentTitle.trim()) {
            return toast.error(t("pleaseEnterTitleFirst"));
        }
        try {
            setIsDescriptionGenerating(true);
            const locationStr = selectedLocationAddress.formattedAddress || selectedLocationAddress.address || selectedLocationAddress.area || [selectedLocationAddress.city, selectedLocationAddress.state, selectedLocationAddress.country].filter(Boolean).join(", ") || "";
            const response = await generateAIPropertyDescriptionApi({
                entity_type: "property",
                title: currentTitle,
                category_id: selectedCategory?.id,
                language_id: selectedLanguage?.id,
                property_type: propertyFormData.propertyType?.toLowerCase(),
                location: locationStr,
                city: selectedLocationAddress.city,
                state: selectedLocationAddress.state,
                country: selectedLocationAddress.country
            });
            if (selectedLanguage?.code === defaultLanguage) {
                setPropertyFormData((prev) => ({
                    ...prev,
                    propertyDescription: response?.data?.description || "",
                }));
            } else {
                handleMultiLangChange(selectedLanguage, "description", response?.data?.description || "");
            }
        } catch (error) {
            console.error("Error generating AI property description:", error);
            toast.error(error?.message);
        } finally {
            setIsDescriptionGenerating(false);
        }
    };

    const handleGenerateAIMetaData = async () => {
        if (!isGeminiAiEnabled(websettings)) return;
        const titleForMeta = getAnyListingTitle();
        if (!titleForMeta) {
            return toast.error(t("pleaseEnterTitleFirst"));
        }
        try {
            setIsMetaDataGenerating(true);
            const locationStr = selectedLocationAddress.formattedAddress || selectedLocationAddress.address || selectedLocationAddress.area || [selectedLocationAddress.city, selectedLocationAddress.state, selectedLocationAddress.country].filter(Boolean).join(", ") || "";
            const response = await generateAIPropertyMetaDataApi({
                entity_type: "property",
                title: titleForMeta,
                category_id: selectedCategory?.id,
                language_id: selectedLanguage?.id,
                property_type: propertyFormData.propertyType?.toLowerCase(),
                location: locationStr,
                city: selectedLocationAddress.city,
                state: selectedLocationAddress.state,
                country: selectedLocationAddress.country
            });
            const data = response?.data;
            // Non-default languages store meta in translations; the default language keeps the plain SEO fields
            const metaData = data;
            if (selectedLanguage && selectedLanguage?.code !== defaultLanguage) {
                handleMultiLangChange(selectedLanguage, "metaTitle", metaData?.meta_title || "");
                handleMultiLangChange(selectedLanguage, "metaKeywords", metaData?.meta_keywords || "");
                handleMultiLangChange(selectedLanguage, "metaDescription", metaData?.meta_description || "");
            } else {
                setSeoFormData((prev) => ({
                    ...prev,
                    metaTitle: data?.meta_title || "",
                    metaKeywords: data?.meta_keywords || "",
                    metaDescription: data?.meta_description || "",
                }));
            }
        } catch (error) {
            toast.error(error?.message);
            console.error("Failed to generate AI meta data:", error);
        } finally {
            setIsMetaDataGenerating(false);
        }
    };

    useEffect(() => {
        return () => {
            mediaFormData.titleImages.forEach(file => {
                if (file instanceof File) {
                    URL.revokeObjectURL(URL.createObjectURL(file));
                }
            });
            mediaFormData.images3D.forEach(file => {
                if (file instanceof File) {
                    URL.revokeObjectURL(URL.createObjectURL(file));
                }
            });
            mediaFormData.galleryImages.forEach(file => {
                if (file instanceof File) {
                    URL.revokeObjectURL(URL.createObjectURL(file));
                }
            });
        };
    }, [mediaFormData]);

    const steps = [
        {
            id: "categories",
            number: 1,
            title: t("categories"),
            subtitle: selectedCategory?.translated_name || selectedCategory?.category || t("propertyType"),
            headerTitle: t("chooseCategory"),
            headerSubtitle: t("chooseCategoryDesc"),
        },
        {
            id: "location",
            number: 2,
            title: t("location"),
            subtitle: t("addressAndMap"),
            headerTitle: t("location"),
            headerSubtitle: t("locationHeaderDesc"),
        },
        {
            id: "propertyDetails",
            number: 3,
            title: t("propertyDetails"),
            subtitle: t("basicAndPrice"),
            headerTitle: t("propertyDetails"),
            headerSubtitle: t("propertyDetailsDesc"),
        },
        {
            id: "imagesVideo",
            number: 4,
            title: t("imagesVideo"),
            subtitle: t("photoAndMedia"),
            headerTitle: t("imagesVideo"),
            headerSubtitle: t("imagesVideoHeaderDesc"),
        },
        {
            id: "facilities",
            number: 5,
            title: t("facilities"),
            subtitle: t("roomsAndArea"),
            headerTitle: t("facilities"),
            headerSubtitle: t("facilitiesHeaderDesc"),
        },
        {
            id: "outdoorFacilities",
            number: 6,
            title: t("outdoorFacilities"),
            subtitle: t("nearbyPlaces"),
            headerTitle: t("outdoorFacilities"),
            headerSubtitle: t("outdoorFacilitiesHeaderDesc"),
        },
        {
            id: "seoSettings",
            number: 7,
            title: t("seoSettings"),
            subtitle: t("searchAndSharing"),
            headerTitle: t("seoSettings"),
            headerSubtitle: t("seoSettingsHeaderDesc"),
        },
        {
            id: "preview",
            number: 8,
            title: t("previewProperty"),
            subtitle: t("reviewAndSubmit"),
            headerTitle: t("previewProperty"),
            headerSubtitle: t("previewPropertyDesc"),
        },
    ];

    const tabOrder = ["categories", "location", "propertyDetails", "imagesVideo", "facilities", "outdoorFacilities", "seoSettings", "preview"];
    const currentStepIndex = Math.max(0, tabOrder.indexOf(activeTab));
    const currentStepInfo = steps[currentStepIndex] || steps[0];
    // The category can't change once a listing exists, so the first step is shown but never opened and Back stops at the first editable step
    const FIRST_EDITABLE_INDEX = LOCKED_TABS.length;

    const handleNextStep = () => {
        if (currentStepIndex < tabOrder.length - 1) {
            const nextTab = tabOrder[currentStepIndex + 1];
            handleCheckRequiredFields(activeTab, nextTab);
        } else {
            handleCheckRequiredFields("preview", null);
        }
    };

    const handlePrevStep = () => {
        if (currentStepIndex > FIRST_EDITABLE_INDEX) {
            const prevTab = tabOrder[currentStepIndex - 1];
            setActiveTab(prevTab);
            setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
        }
    };

    if (isLoading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-8 w-64" />
                <div className="bg-card p-6 rounded-2xl border border-border shadow-card">
                    <div className="space-y-4">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-24 w-full" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-3 sm:space-y-6">
            {/* Top Page Header / Breadcrumbs */}
            <div className="flex items-start gap-3 sm:gap-4">
                {isUserRoute && (
                    <button
                        type="button"
                        onClick={() => router.back()}
                        aria-label={t("back")}
                        className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity cursor-pointer mt-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <FiArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 rtl:rotate-180" />
                    </button>
                )}
                <div className="flex flex-col gap-1 sm:gap-1.5 items-start justify-center">
                    <h1 className="text-xl sm:text-2xl font-bold text-foreground leading-tight">
                        {t("editProperty")}
                    </h1>
                    <p className="text-xs sm:text-sm font-medium text-muted-foreground leading-relaxed sm:leading-normal">
                        {t("editPropertySubtitle") || t("addPropertySubtitle")}
                    </p>
                </div>
            </div>

            {/* Main Stepper + Content Layout */}
            <div className="flex flex-col lg:flex-row gap-3 sm:gap-6 items-start">
                {/* Left Stepper Sidebar */}
                <div className="w-full lg:w-[300px] xl:w-[320px] shrink-0 bg-card text-card-foreground rounded-2xl border border-border shadow-card p-2 sm:p-3 lg:p-3 xl:p-4 flex flex-row lg:flex-col gap-2 lg:gap-1 overflow-x-auto lg:overflow-visible no-scrollbar self-start">
                    {steps.map((step, index) => {
                        const isActive = activeTab === step.id;
                        const isLocked = LOCKED_TABS.includes(step.id);
                        const isCompleted = !isLocked && index < currentStepIndex;
                        return (
                            <button
                                key={step.id}
                                type="button"
                                onClick={() => handleTabChange(step.id)}
                                aria-disabled={isLocked}
                                className={`${isLocked ? "opacity-70 cursor-not-allowed" : "cursor-pointer"} shrink-0 lg:w-full text-start p-2.5 sm:p-3.5 lg:p-3 xl:p-4 rounded-xl flex items-center gap-2.5 sm:gap-3.5 lg:gap-3 xl:gap-4 transition-all duration-200 min-w-max lg:min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                    isActive
                                        ? "bg-primary/10"
                                        : "bg-transparent hover:bg-muted/60"
                                }`}
                            >
                                <div
                                    className={`w-9 h-9 sm:w-11 sm:h-11 lg:w-12 lg:h-12 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                                        isCompleted
                                            ? "bg-primary border-transparent text-primary-foreground"
                                            : isActive
                                                ? "bg-card border-primary text-primary"
                                                : "bg-card border-border text-foreground"
                                    }`}
                                >
                                    {isLocked ? (
                                        <FiLock className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6" aria-label={t("categoryLockedWhenEditing")} />
                                    ) : isCompleted ? (
                                        <FiCheck className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-primary-foreground stroke-[2.5]" />
                                    ) : (
                                        <span className="text-sm sm:text-base font-bold">
                                            {step.number}
                                        </span>
                                    )}
                                </div>
                                <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                                    <p
                                        className={`text-xs sm:text-sm lg:text-base font-bold leading-tight whitespace-nowrap lg:truncate ${
                                            isActive ? "text-primary" : "text-foreground"
                                        }`}
                                    >
                                        {step.title}
                                    </p>
                                    <p className="text-[11px] sm:text-xs lg:text-sm font-medium leading-tight text-muted-foreground whitespace-nowrap lg:truncate hidden sm:block">
                                        {step.subtitle}
                                    </p>
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Right Form Step Card */}
                <div className="flex-1 min-w-0 w-full flex flex-col">
                    <div>
                        {/* Step Card Header */}
                        <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-3 sm:pb-4 px-2 sm:px-0">
                            <div className="flex-1 flex flex-col justify-start items-start gap-1">
                                <h2 className="text-foreground text-lg sm:text-xl font-bold leading-tight sm:leading-6">
                                    {currentStepInfo.headerTitle}
                                </h2>
                                <p className="text-muted-foreground text-sm sm:text-base font-medium leading-5 sm:leading-6">
                                    {currentStepInfo.headerSubtitle}
                                </p>
                            </div>
                            <div className="px-3 py-1 sm:px-4 sm:py-1 bg-primary/10 rounded-full flex justify-center items-center shrink-0 self-start sm:self-auto">
                                <span className="text-primary text-xs sm:text-sm font-bold leading-4 tracking-wider uppercase">
                                    {t("step")} {currentStepInfo.number} {t("of")} {steps.length}
                                </span>
                            </div>
                        </div>

                        {/* Step Body Content */}
                        <div id="listing-step-body" className="w-full flex-1 flex flex-col justify-start items-start gap-3 sm:gap-4 scroll-mt-24">
                                <div className="w-full">
                                    {activeTab === "propertyDetails" && (
                                        <PropertyDetailsTab
                                            selectedCategory={selectedCategory}
                                            handleUpdatePropertyForm={handleEditPropertyForm}
                                            propertyFormData={propertyFormData}
                                            selectedLocationAddress={selectedLocationAddress}
                                            handleCheckRequiredFields={handleCheckRequiredFields}
                                            selectedLanguage={selectedLanguage}
                                            setSelectedLanguage={setSelectedLanguage}
                                            languages={languages}
                                            translations={translations}
                                            handleMultiLangChange={handleMultiLangChange}
                                            handleGenerateAIDescription={handleGenerateAIDescription}
                                            isDescriptionGenerating={isDescriptionGenerating}
                                            isEditing={true}
                                            listingCountry={listingCountry}
                                            setListingCountry={handleListingCountryChange}
                                            pgData={pgData}
                                            onPgDataChange={setPgData}
                                            hideFooter={true}
                                        />
                                    )}

                                    {activeTab === "imagesVideo" && (
                                        <ImagesVideoTab
                                            showLoader={showLoader}
                                            handleCheckRequiredFields={handleCheckRequiredFields}
                                            mediaFormData={mediaFormData}
                                            setMediaFormData={setMediaFormData}
                                            handleNewFileUpload={handleNewFileUpload}
                                            isEditing={true}
                                            isProperty={true}
                                            handleRemoveGalleryImages={handleRemoveGalleryImages}
                                            handleRemoveDocuments={handleRemoveDocuments}
                                            handleRemoveMedia={handleRemoveMedia}
                                            handleTabChange={handleTabChange}
                                            isCustomVideoUpload={isCustomVideoUpload}
                                            setShouldRemoveVideo={setShouldRemoveVideo}
                                            hideFooter={true}
                                        />
                                    )}

                                    {activeTab === "facilities" && (
                                        <FacilitiesComponent
                                            formData={parameterFormData}
                                            setFormData={setParameterFormData}
                                            selectedCategory={selectedCategory}
                                            categories={categories}
                                            handleCheckRequiredFields={handleCheckRequiredFields}
                                            handleTabChange={handleTabChange}
                                            isEditing={true}
                                            hideFooter={true}
                                        />
                                    )}

                                    {activeTab === "outdoorFacilities" && (
                                        <OutdoorFacilitiesComponent
                                            facilities={facilities}
                                            facilityDistances={facilityDistances}
                                            handleDistanceChange={handleEditDistanceChange}
                                            handleCheckRequiredFields={handleCheckRequiredFields}
                                            handleTabChange={handleTabChange}
                                            isEditing={true}
                                            hideFooter={true}
                                        />
                                    )}

                                    {activeTab === "location" && (
                                        <LocationComponent
                                            selectedLocationAddress={selectedLocationAddress}
                                            setSelectedLocationAddress={setSelectedLocationAddress}
                                            handleLocationSelect={handleEditLocationSelect}
                                            handleCheckRequiredFields={handleCheckRequiredFields}
                                            isEditing={true}
                                            listingCountry={listingCountry}
                                            hideFooter={true}
                                        />
                                    )}

                                    {activeTab === "preview" && (
                                        <PropertyListingPreview
                                            formState={previewFormState}
                                            isAi={false}
                                            languages={languages}
                                            translations={translations}
                                            selectedLanguage={selectedLanguage}
                                            onSelectLanguage={setSelectedLanguage}
                                            onEdit={setEditSection}
                                            onRemoveGallery={(index) => handleRemoveGalleryImages(index)}
                                            onAddGalleryFiles={(files) => handleNewFileUpload("galleryImages", files)}
                                            onAddTitleFile={(file) => handleNewFileUpload("titleImages", [file])}
                                            onAddOgFile={handleSeoImageUpload}
                                        />
                                    )}

                                    {activeTab === "seoSettings" && (
                                        <SEODetailsTab
                                            showLoader={showLoader}
                                            handleSubmit={() => handleSubmitWithPackageCheck()}
                                            handleTabChange={handleTabChange}
                                            seoFormData={seoFormData}
                                            selectedLanguage={selectedLanguage}
                                            setSelectedLanguage={setSelectedLanguage}
                                            languages={languages}
                                            translations={translations}
                                            handleMultiLangChange={handleMultiLangChange}
                                            handleFillSeoFormData={handleEditSeoFormData}
                                            handleSeoImageUpload={handleSeoImageUpload}
                                            isEditing={true}
                                            setIsRemoveOgImage={setIsRemoveOgImage}
                                            handleGenerateAIMetaData={handleGenerateAIMetaData}
                                            isMetaDataGenerating={isMetaDataGenerating}
                                            hideFooter={true}
                                        />
                                    )}
                                </div>
                        </div>
                    </div>

                    {/* Bottom Step Action Bar */}
                    <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 pt-3 sm:pt-4 px-2 sm:px-0">
                        <div className="w-full sm:w-auto">
                            {currentStepIndex > FIRST_EDITABLE_INDEX ? (
                                <button
                                    type="button"
                                    onClick={handlePrevStep}
                                    disabled={showLoader}
                                    className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-xl border border-border bg-card text-foreground hover:bg-muted font-medium text-sm sm:text-base leading-5 sm:leading-6 flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <FiArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-foreground rtl:rotate-180" />
                                    <span>{t("back")}</span>
                                </button>
                            ) : (
                                <div className="hidden sm:block" />
                            )}
                        </div>

                        <div className="flex flex-col sm:flex-row items-center justify-end gap-2.5 w-full sm:w-auto">
                            {/* Only a listing that is already a draft can be saved as one; every other status must be updated */}
                            {listingRequestStatus === "draft" && (
                                <button
                                    type="button"
                                    onClick={() => handleEditProperty(null, { isDraft: true })}
                                    disabled={showLoader}
                                    className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-xl border border-border bg-card text-foreground hover:bg-muted text-sm sm:text-base font-medium leading-5 sm:leading-6 flex justify-center items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    {showLoader && activeAction === "draft" ? (
                                        <div className="flex items-center gap-2">
                                            <svg className="animate-spin h-4 w-4 text-foreground" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            <span>{t("processing")}</span>
                                        </div>
                                    ) : (
                                        <>
                                            <FiSave className="w-4 h-4 text-foreground" />
                                            <span>{t("saveAsDraft")}</span>
                                        </>
                                    )}
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={handleNextStep}
                                disabled={showLoader}
                                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-primary rounded-xl text-primary-foreground text-sm sm:text-base font-medium leading-5 sm:leading-6 flex justify-center items-center gap-1.5 hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {showLoader && activeAction === "submit" ? (
                                    <div className="flex items-center gap-2">
                                        <svg className="animate-spin h-4 w-4 text-primary-foreground" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <span>{t("processing")}</span>
                                    </div>
                                ) : activeTab === "preview" ? (
                                    <span>{listingRequestStatus === "draft" ? t("activateProperty") : t("updateProperty")}</span>
                                ) : (
                                    <>
                                        <span>{t("continue")}</span>
                                        <FiArrowRight className="w-4 h-4 text-primary-foreground rtl:rotate-180" />
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <EditSectionModal
                open={Boolean(editSection)}
                title={editSection ? t(PROPERTY_SECTION_TITLES[editSection]) : ""}
                onClose={() => setEditSection(null)}
                onDone={handleModalDone}
            >
                {editSection && (
                    <PropertySectionEditor
                        section={editSection}
                        isEditing
                        selectedCategory={selectedCategory}
                        // The category is fixed for an existing listing
                        hideCategory
                        handleUpdatePropertyForm={handleEditPropertyForm}
                        propertyFormData={propertyFormData}
                        selectedLocationAddress={selectedLocationAddress}
                        setSelectedLocationAddress={setSelectedLocationAddress}
                        handleLocationSelect={handleEditLocationSelect}
                        selectedLanguage={selectedLanguage}
                        setSelectedLanguage={setSelectedLanguage}
                        languages={languages}
                        translations={translations}
                        handleMultiLangChange={handleMultiLangChange}
                        handleGenerateAIDescription={handleGenerateAIDescription}
                        isDescriptionGenerating={isDescriptionGenerating}
                        listingCountry={listingCountry}
                        setListingCountry={handleListingCountryChange}
                        showLoader={showLoader}
                        mediaFormData={mediaFormData}
                        setMediaFormData={setMediaFormData}
                        handleNewFileUpload={handleNewFileUpload}
                        handleRemoveGalleryImages={handleRemoveGalleryImages}
                        handleRemoveDocuments={handleRemoveDocuments}
                        handleRemoveMedia={handleRemoveMedia}
                        setShouldRemoveVideo={setShouldRemoveVideo}
                        isCustomVideoUpload={isCustomVideoUpload}
                        parameterFormData={parameterFormData}
                        setParameterFormData={setParameterFormData}
                        categories={categories}
                        facilities={facilities}
                        facilityDistances={facilityDistances}
                        handleDistanceChange={handleEditDistanceChange}
                        seoFormData={seoFormData}
                        handleFillSeoFormData={handleEditSeoFormData}
                        handleSeoImageUpload={handleSeoImageUpload}
                        setIsRemoveOgImage={setIsRemoveOgImage}
                        handleGenerateAIMetaData={handleGenerateAIMetaData}
                        isMetaDataGenerating={isMetaDataGenerating}
                    />
                )}
            </EditSectionModal>

            <PayAsYouGoModal
                isOpen={showPayAsYouGoModal}
                onClose={clearPayAsYouGoFlow}
                payAsYouGoData={payAsYouGoData}
                onContinuePayment={() => setShowPaymentSelection(true)}
                onViewMorePlans={() => {
                    clearPayAsYouGoFlow();
                    push(isUserRoute ? `/subscription-plan` : `/agent/packages`);
                }}
                isProcessing={paymentLoading}
            />

            <PaymentSelectionModalWrapper
                payAsYouGoData={payAsYouGoData}
                paymentSettingsData={paymentSettingsData}
                showPaymentSelection={showPaymentSelection}
                setShowPaymentSelection={setShowPaymentSelection}
                paymentLoading={paymentLoading}
                setPaymentLoading={setPaymentLoading}
                router={router}
                push={push}
                websettings={websettings}
                onPaymentSuccess={handlePayAsYouGoPaymentSuccess}
                onPaymentFailed={clearPayAsYouGoFlow}
            />
        </div>
    );
};

export default EditProperty;
