"use client";
import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from '@/components/context/TranslationContext';
import { Skeleton } from "@/components/ui/skeleton";
import { generateAIPropertyDescriptionApi, generateAIPropertyMetaDataApi, getUserProjectsApi, postProjectApi, getPackagesApi, getPaymentSettingsApi } from '@/api/apiRoutes';
import toast from 'react-hot-toast';
import { generateSlug, isGeminiAiEnabled } from '@/utils/helperFunction';
import { getRequiredListingLanguage, getListingTextError, getListingTitleForLanguage } from '@/utils/listingCountryHelpers';
import { getFirstIncompleteProjectStep } from '@/utils/draftStepHelper';
import { checkPackageAvailable } from '@/utils/checkPackages/checkPackage';
import { PackageTypes } from '@/utils/checkPackages/packageTypes';
import PayAsYouGoModal from '@/components/modal/PayAsYouGoModal';
import PaymentSelectionModalWrapper from '@/components/modal/PaymentSelectionModalWrapper';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import LocationComponent from '@/components/reusable-components/add-property/LocationComponent';
import ImagesVideoTab from '@/components/reusable-components/add-project/ImagesVideoTab';
import SEODetailsTab from '@/components/reusable-components/add-property/SEODetailsTab';
import ProjectDetailsTab from '@/components/reusable-components/add-project/ProjectDetailsTab';
import FloorDetails from '@/components/reusable-components/add-project/FloorDetails';
import { FiArrowLeft, FiArrowRight, FiCheck, FiLock, FiSave } from 'react-icons/fi';
import { useLocalizedNavigate } from "@/hooks/useLocalizedNavigate";
import ProjectListingPreview from "@/components/listing-preview/ProjectListingPreview";
import EditSectionModal from "@/components/listing-preview/EditSectionModal";
import ProjectSectionEditor, { PROJECT_SECTION_VALIDATION, PROJECT_SECTION_TITLES } from "@/components/listing-preview/ProjectSectionEditor";
import { validateProjectSection, findFirstInvalidSection } from "@/utils/listing/sectionValidators";

// Steps shown in the stepper but never opened while editing
const LOCKED_TABS = ["categories"];

const EditProject = ({ params }) => {
    const router = useRouter();
    const { push } = useLocalizedNavigate();
    const { lang, slug } = router?.query;
    // Get projectSlug from the params passed through UserRoot component
    const projectSlug = params?.[0] || (Array.isArray(slug) ? (slug.length > 1 ? slug[1] : slug[0]) : (typeof slug === 'string' ? (slug.includes('/') ? slug.split('/').filter(Boolean).pop() : slug) : null));
    const userData = useSelector(state => state.User?.data);
    const languages = useSelector(state => state.LanguageSettings?.languages) || [];
    const activeLanguage = useSelector(state => state.LanguageSettings?.active_language);
    const defaultLanguage = useSelector(state => state.LanguageSettings?.default_language);
    const t = useTranslation();
    const [activeTab, setActiveTab] = useState("projectDetails");
    const [editSection, setEditSection] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showLoader, setShowLoader] = useState(false);
    // Which footer action is in flight — drives which button shows its own spinner
    // (Back/Save as draft/Continue all still disable together while any action runs).
    const [activeAction, setActiveAction] = useState(null); // 'draft' | 'submit' | null
    const [removedGalleryImages, setRemovedGalleryImages] = useState([]);
    const [removedDocuments, setRemovedDocuments] = useState([]);
    const [removedPlans, setRemovedPlans] = useState([]);
    const [removedMetaImage, setRemovedMetaImage] = useState(false);
    const [listingRequestStatus, setListingRequestStatus] = useState("");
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

    const websettings = useSelector(state => state.WebSetting?.data);
    const currentLocation = useSelector((state) => state.location);
    const isCustomVideoUpload = websettings?.show_direct_video_upload === "1";

    // Find the active language object from the languages array
    const activeLanguageObj = useMemo(() => {
        if (!activeLanguage || !languages.length) return null;
        return languages.find(l => l.code === activeLanguage) || null;
    }, [activeLanguage, languages]);

    const [selectedLanguage, setSelectedLanguage] = useState(activeLanguageObj || activeLanguage || "English");
    const [translations, setTranslations] = useState([]);
    const countries = useSelector(state => state.CountrySettings?.countries) || [];

    // Country the listing is published under — "all" is a transient sentinel until the
    // country list loads and the tab auto-selects a real country (no "All" option).
    // Initialized from the fetched project's country_id once loaded.
    const [listingCountry, setListingCountry] = useState("all");

    // Keep the selected language tab in sync when the site language changes
    useEffect(() => {
        setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
    }, [activeLanguageObj, activeLanguage]);

    const isUserRoute = router?.asPath?.includes("/user");

    // Project Details Form State
    const [selectedCategory, setSelectedCategory] = useState("");

    const [projectFormData, setProjectFormData] = useState({
        projectType: "upcoming",
        projectTitle: "",
        projectSlug: "",
        projectDescription: "",
        isPremiumProject: false,
        reraNumber: "",
    });

    // SEO Settings Form State
    const [seoFormData, setSeoFormData] = useState({
        metaTitle: "",
        metaKeywords: "",
        metaDescription: "",
        ogImage: null
    });

    // Floor Details Form State
    const [floorFormData, setFloorFormData] = useState([
        { floorTitle: '', floorImage: null }
    ]);

    // Combined Media Form State
    const [mediaFormData, setMediaFormData] = useState({
        titleImage: null,
        documents: [],
        galleryImages: [],
        videoLink: '',
        videoType: 'youtubeLink',
        customVideo: null
    });

    // Location Form State
    const [selectedLocationAddress, setSelectedLocationAddress] = useState({
        city: '',
        state: '',
        country: '',
        area: '',
        society: '',
        pincode: '',
        landmark: '',
        formattedAddress: '',
        latitude: 0,
        longitude: 0
    });

    const handleListingCountryChange = (country) => {
        setListingCountry(country);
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

    const [editProjectId, setEditProjectId] = useState(null);
    const [shouldRemoveVideo, setShouldRemoveVideo] = useState(false);

    const handleFetchProjectDetails = async () => {
        try {
            setIsLoading(true);
            const response = await getUserProjectsApi({ slug_id: projectSlug, type: " ", request_status: " " });

            if (!response.error) {
                const projectData = response.data;

                // Set category from API response
                setSelectedCategory(projectData.category);
                setListingRequestStatus(projectData.request_status || "");

                setEditProjectId(projectData.id);

                // Set project form data
                const parsedProjectFormData = {
                    projectType: projectData.type || "upcoming",
                    projectTitle: projectData.title || "",
                    projectSlug: projectData.slug_id || "",
                    projectDescription: projectData.description || "",
                    isPremiumProject: projectData.is_premium === 1 || projectData.is_premium === true || projectData.is_premium === "1" || false,
                    reraNumber: projectData.rera_number || "",
                };
                setProjectFormData(parsedProjectFormData);

                // Reflect the server-resolved country back into the "list in" picker
                const matchedListingCountry = projectData.country_id
                    ? countries.find(country => country.id === projectData.country_id)
                    : null;
                setListingCountry(matchedListingCountry || "all");

                // Set SEO form data
                setSeoFormData({
                    metaTitle: projectData.meta_title || "",
                    metaKeywords: projectData.meta_keywords || "",
                    metaDescription: projectData.meta_description || "",
                    ogImage: projectData.meta_image || null
                });

                // Set location data
                const parsedLocationData = {
                    city: projectData.city || "",
                    state: projectData.state || "",
                    country: projectData.country || "",
                    area: projectData.area || "",
                    society: projectData.society || "",
                    pincode: projectData.pincode || "",
                    landmark: projectData.landmark || "",
                    formattedAddress: projectData.location || "",
                    latitude: projectData.latitude || 0,
                    longitude: projectData.longitude || 0
                };
                setSelectedLocationAddress(parsedLocationData);

                // Set floor plan data
                let parsedFloorData = [];
                if (projectData.plans && projectData.plans.length > 0) {
                    parsedFloorData = projectData.plans.map(plan => ({
                        id: plan.id,
                        floorTitle: plan.title || "",
                        floorImage: plan.document || null
                    }));
                    setFloorFormData(parsedFloorData);
                }

                // Set media data
                const videoTypeMap = { 1: 'youtubeLink', 2: 'vimeoLink', 0: 'customVideo' };
                const rawVideoType = projectData.video_type;
                let resolvedVideoType = "youtubeLink";

                if (projectData.video_link) {
                    if (rawVideoType !== undefined && rawVideoType !== null && rawVideoType !== "") {
                        resolvedVideoType = videoTypeMap[Number(rawVideoType)] || "youtubeLink";
                    } else {
                        resolvedVideoType = "youtubeLink";
                    }
                } else if (rawVideoType !== undefined && rawVideoType !== null && rawVideoType !== "") {
                    resolvedVideoType = videoTypeMap[Number(rawVideoType)] || "youtubeLink";
                }

                const parsedMediaFormData = {
                    titleImage: projectData.image || null,
                    documents: projectData.documents || [],
                    galleryImages: projectData.gallary_images || [],
                    videoLink: projectData.video_link || "",
                    videoType: resolvedVideoType,
                    customVideo: null
                };
                setMediaFormData(parsedMediaFormData);

                // Set translations if they exist
                let translationsData = [];
                if (projectData.translations && Array.isArray(projectData.translations)) {
                    const translationsByLanguage = {};

                    projectData.translations.forEach(translation => {
                        const langId = translation.language_id;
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

                        if (translation.title !== undefined || translation.description !== undefined) {
                            if (translation.title !== undefined) translationsByLanguage[langId].title = translation.title || "";
                            if (translation.description !== undefined) translationsByLanguage[langId].description = translation.description || "";
                            if (translation.title_translation_id) translationsByLanguage[langId].title_translation_id = translation.title_translation_id;
                            if (translation.description_translation_id) translationsByLanguage[langId].description_translation_id = translation.description_translation_id;
                        }

                        if (translation.key === "title" || translation.field_type === "title") {
                            translationsByLanguage[langId].title = translation.value || "";
                            translationsByLanguage[langId].title_translation_id = translation.id || "";
                        } else if (translation.key === "description" || translation.field_type === "description") {
                            translationsByLanguage[langId].description = translation.value || "";
                            translationsByLanguage[langId].description_translation_id = translation.id || "";
                        }

                        // Meta fields arrive either flat (meta_title) or as key/value rows
                        [["meta_title", "metaTitle"], ["meta_description", "metaDescription"], ["meta_keywords", "metaKeywords"]].forEach(([apiKey, stateKey]) => {
                            if (translation[apiKey] !== undefined) translationsByLanguage[langId][stateKey] = translation[apiKey] || "";
                            if (translation[`${apiKey}_translation_id`]) translationsByLanguage[langId][`${apiKey}_translation_id`] = translation[`${apiKey}_translation_id`];
                            if (translation.key === apiKey || translation.field_type === apiKey) {
                                translationsByLanguage[langId][stateKey] = translation.value || "";
                                translationsByLanguage[langId][`${apiKey}_translation_id`] = translation.id || "";
                            }
                        });
                    });

                    translationsData = Object.values(translationsByLanguage);
                    setTranslations(translationsData);
                } else {
                    setTranslations([]);
                }

                // Determine and set the first incomplete step
                const initialStep = getFirstIncompleteProjectStep({
                    projectData,
                    projectFormData: parsedProjectFormData,
                    mediaFormData: parsedMediaFormData,
                    selectedLocationAddress: parsedLocationData,
                    floorFormData: parsedFloorData,
                    selectedCategory: projectData.category,
                    translations: translationsData,
                    listingCountry: matchedListingCountry || "all",
                    languages,
                    defaultLanguage,
                    countries,
                    isDraft: projectData.request_status === "draft"
                });
                setActiveTab(initialStep);
            } else {
                toast.error(t(response.message) || t("somethingWentWrong"));
            }
        } catch (error) {
            console.error("Error fetching project details:", error);
            toast.error(t(error?.message) || t("errorFetchingProjectDetails"));
        } finally {
            setIsLoading(false);
        }
    };

    // Fetch project details when slug_id is available
    useEffect(() => {
        if (projectSlug) {
            handleFetchProjectDetails();
        }
    }, [projectSlug]);

    // Initialize selected language when translations are loaded
    useEffect(() => {
        if (translations.length > 0 && !selectedLanguage) {
            setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
        }
    }, [translations, activeLanguageObj, activeLanguage, selectedLanguage]);

    // Handle multilingual data changes
    const handleMultiLangChange = (language, field, value) => {
        setTranslations(prev => {
            const existingIndex = prev.findIndex(item =>
                item.language_id === language.id ||
                item.language_id === language
            );

            const newTranslations = [...prev];

            if (existingIndex !== -1) {
                newTranslations[existingIndex] = {
                    ...newTranslations[existingIndex],
                    [field]: value
                };
            } else {
                newTranslations.push({
                    language_id: language.id || language,
                    [field]: value
                });
            }

            return newTranslations;
        });
    };

    // Handle removing any type of media
    const handleRemoveMedia = (type, index, id = null) => {
        if (type === 'titleImage') {
            setMediaFormData(prev => ({
                ...prev,
                titleImage: null
            }));
            return;
        }

        setMediaFormData(prev => {
            const updatedMedia = [...prev[type]];

            if (id && type === 'galleryImages') {
                setRemovedGalleryImages(prevRemoved => [...prevRemoved, id]);
            } else if (id && type === 'documents') {
                setRemovedDocuments(prevRemoved => [...prevRemoved, id]);
            }

            updatedMedia.splice(index, 1);
            return {
                ...prev,
                [type]: updatedMedia
            };
        });
    };

    const handleRemoveGalleryImages = (index, id) => {
        if (id) {
            setRemovedGalleryImages(prev => [...prev, id]);
        }
        handleRemoveMedia('galleryImages', index);
    };

    const handleRemoveDocuments = (index, id) => {
        if (id) {
            setRemovedDocuments(prev => [...prev, id]);
        }
        handleRemoveMedia('documents', index);
    };

    // Update project form field handler
    const handleUpdateProjectForm = (e, customName, customValue) => {
        if (customName && customValue !== undefined) {
            setProjectFormData(prev => ({
                ...prev,
                [customName]: customValue
            }));
            return;
        }

        if (e && e.target) {
            const { name, value, type, checked } = e.target;

            if (name === "title") {
                setProjectFormData(prev => ({
                    ...prev,
                    projectTitle: value,
                    projectSlug: generateSlug(value)
                }));
                return;
            }

            if (name === "description") {
                setProjectFormData(prev => ({
                    ...prev,
                    projectDescription: value
                }));
                return;
            }

            if (name === "projectTitle") {
                setProjectFormData(prev => ({
                    ...prev,
                    [name]: value,
                    projectSlug: generateSlug(value)
                }));
                return;
            }

            if (type === 'checkbox') {
                setProjectFormData(prev => ({
                    ...prev,
                    [name]: checked
                }));
                return;
            }

            setProjectFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleFillSeoFormData = (e, customName, customValue) => {
        if (customName && customValue !== undefined) {
            if (customName === 'ogImage' && customValue === null) {
                setRemovedMetaImage(true);
            } else if (customName === 'ogImage' && customValue !== null) {
                setRemovedMetaImage(false);
            }

            setSeoFormData(prev => ({
                ...prev,
                [customName]: customValue
            }));
            return;
        }

        if (e && e.target) {
            const { name, value } = e.target;
            setSeoFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleCheckRequiredFields = (currentTab, nextTab) => {
        let missingFields = false;

        switch (currentTab) {
            case "projectDetails":
                if (!listingCountry || listingCountry === "all" || !listingCountry?.id) {
                    toast.error(t("pleaseSelectCountry") || t("countryIsRequired") || "Please select a country");
                    missingFields = true;
                    break;
                }

                {
                    const requiredLanguage = getRequiredListingLanguage({ listingCountry, languages, defaultLanguageCode: defaultLanguage });
                    const textError = getListingTextError({
                        t,
                        requiredLanguage,
                        defaultLanguageCode: defaultLanguage,
                        plainTitle: projectFormData.projectTitle,
                        plainDescription: projectFormData.projectDescription,
                        translations,
                        titleRequiredKey: "projectTitleIsRequired",
                        descriptionRequiredKey: "projectDescriptionIsRequired"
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
                break;
            case "floorDetails":
                if (floorFormData.length > 0) {
                    for (let i = 0; i < floorFormData.length; i++) {
                        const floor = floorFormData[i];
                        if (floor.floorTitle?.trim() && !floor.floorImage) {
                            toast.error(`${t("floorImageIsRequired")}${floorFormData.length > 1 ? ` (#${i + 1})` : ""}`);
                            missingFields = true;
                            break;
                        }
                    }
                }
                break;
            case "imagesVideo":
                if (!mediaFormData.titleImage) {
                    toast.error(t("projectTitleImageIsRequired"));
                    missingFields = true;
                    break;
                }
                break;

            default:
                break;
        }

        if (!missingFields) {
            if (nextTab === "submit") {
                handleSubmitWithPackageCheck();
            } else if (nextTab) {
                setActiveTab(nextTab);
            }
            return true;
        }
        return false;
    };

    // The plain title is empty when the text lives only in the country's language, so fall back to the selected, then the required, language
    const getAnyListingTitle = () => {
        const titleFor = (language) => getListingTitleForLanguage({ language, defaultLanguageCode: defaultLanguage, plainTitle: projectFormData.projectTitle, translations });
        const requiredLanguage = getRequiredListingLanguage({ listingCountry, languages, defaultLanguageCode: defaultLanguage });
        return titleFor(selectedLanguage) || projectFormData.projectTitle?.trim() || titleFor(requiredLanguage);
    };

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [activeTab]);

    const handleTabChange = (value) => {
        if (LOCKED_TABS.includes(value)) {
            toast.error(t("categoryLockedWhenEditing"));
            return;
        }
        const tabOrder = ["categories", "location", "projectDetails", "imagesVideo", "floorDetails", "seoSettings", "preview"];
        const currentIndex = tabOrder.indexOf(activeTab);
        const targetIndex = tabOrder.indexOf(value);

        if (targetIndex <= currentIndex) {
            setActiveTab(value);
            setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
            return;
        }

        // The preview shows everything, so every step has to pass before it opens
        if (value === "preview") {
            handleGoToPreview();
            return;
        }

        // Only a real move resets the language; after a failed check the agent stays on the pill they were editing
        if (handleCheckRequiredFields(activeTab, value)) {
            setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
        }
    };

    const getValidationCtx = () => ({
        t,
        listingCountry,
        projectFormData,
        translations,
        languages,
        defaultLanguage,
        selectedCategory,
        mediaFormData,
        selectedLocationAddress,
        floorFormData
    });

    const previewGuardOrder = ["location", "projectDetails", "imagesVideo", "floorDetails"];

    const handleGoToPreview = () => {
        const invalid = findFirstInvalidSection(previewGuardOrder, validateProjectSection, getValidationCtx());
        if (invalid) {
            toast.error(invalid.message);
            setActiveTab(invalid.section);
            return;
        }
        setActiveTab("preview");
        setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
    };

    const handleSubmitFromPreview = () => {
        const invalid = findFirstInvalidSection(previewGuardOrder, validateProjectSection, getValidationCtx());
        if (!invalid) {
            handleSubmitWithPackageCheck();
            return;
        }
        toast.error(invalid.message);
        const section = Object.keys(PROJECT_SECTION_VALIDATION).find((key) => PROJECT_SECTION_VALIDATION[key] === invalid.section);
        setEditSection(section || "details");
    };

    // The preview's section sheet only closes once that section passes the same checks as its step
    const handleModalDone = () => {
        const message = validateProjectSection(PROJECT_SECTION_VALIDATION[editSection], getValidationCtx());
        if (message) {
            toast.error(message);
            return;
        }
        setEditSection(null);
    };

    const previewFormState = {
        projectFormData,
        mediaFormData,
        floorFormData,
        selectedCategory,
        selectedLocationAddress,
        seoFormData,
        translations,
    };

    const handleLocationSelect = (address) => {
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
            const projectPayAsYouGo = payAsYouGoList.find(
                (item) => item.type === "project" && item.status === 1
            );
            setPayAsYouGoData(projectPayAsYouGo || null);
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
            const isAvailable = await checkPackageAvailable(PackageTypes.PROJECT_LIST);
            if (isAvailable) {
                handleUpdateProject();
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
        handleUpdateProject();
    };

    const handleUpdateProject = async (options = {}) => {
        const { isDraft = false } = options;

        try {
            setShowLoader(true);
            setActiveAction(isDraft ? "draft" : "submit");

            if (isDraft) {
                if (!selectedCategory || !selectedCategory.id) {
                    toast.error(t("pleaseSelectCategory"));
                    setShowLoader(false);
                    setActiveAction(null);
                    return false;
                }
                if (!getAnyListingTitle()) {
                    toast.error(t("projectTitleIsRequired"));
                    setShowLoader(false);
                    setActiveAction(null);
                    return false;
                }
            }

            const plans = [];

            for (const field of floorFormData) {
                const id = field.id || "";
                const title = field.floorTitle?.trim() || "";
                const document = field.floorImage;

                if (document || title) {
                    plans.push({
                        id: id,
                        title: title,
                        document: document instanceof File ? document : (typeof document === "string" ? document : ""),
                    });
                } else if (id) {
                    setRemovedPlans(prev => [...prev, id]);
                }
            }

            const removeFloorsArray = Array.from(removedPlans);
            const removeGalleryArray = Array.from(removedGalleryImages);
            const removeDocArray = Array.from(removedDocuments);

            const filteredDocuments = mediaFormData.documents
                .filter(doc => doc instanceof File);

            const filteredGalleryImages = mediaFormData.galleryImages
                .filter(img => img instanceof File);

            const isUntouchedCustomVideo = mediaFormData.videoType === 'customVideo' && !mediaFormData.customVideo && !mediaFormData.videoLink && !shouldRemoveVideo;
            const resolvedSubmitVideoType = mediaFormData.customVideo
                ? "customVideo"
                : (mediaFormData.videoType === "vimeoLink" ? "vimeoLink" : "youtubeLink");

            const formattedTranslations = translations.map((translation, index) => ({
                translation_id: index,
                language_id: translation.language_id,
                title: translation.title || "",
                description: translation.description || "",
                meta_title: translation.metaTitle || "",
                meta_description: translation.metaDescription || "",
                meta_keywords: translation.metaKeywords || ""
            }));

            // Real coordinates only ever come from an actual place selection or
            // map-pin drag — free-typed city/state/address text alone (no
            // coordinates) is an incomplete, unconfirmed location and must not
            // be sent as if the user picked one.
            const hasUserLocation = Boolean(
                selectedLocationAddress.latitude &&
                selectedLocationAddress.longitude &&
                (selectedLocationAddress.formattedAddress?.trim() ||
                    selectedLocationAddress.city?.trim() ||
                    selectedLocationAddress.state?.trim())
            );

            const data = {
                id: editProjectId,
                title: projectFormData.projectTitle,
                description: projectFormData.projectDescription,
                category_id: selectedCategory?.id,
                type: projectFormData.projectType,
                meta_title: seoFormData.metaTitle,
                meta_description: seoFormData.metaDescription,
                meta_keywords: seoFormData.metaKeywords,
                meta_image: seoFormData.ogImage instanceof File ? seoFormData.ogImage : "",
                city: hasUserLocation ? selectedLocationAddress.city : "",
                state: hasUserLocation ? selectedLocationAddress.state : "",
                country: hasUserLocation ? selectedLocationAddress.country : "",
                area: hasUserLocation ? selectedLocationAddress.area : "",
                society: hasUserLocation ? selectedLocationAddress.society : "",
                pincode: hasUserLocation ? selectedLocationAddress.pincode : "",
                landmark: hasUserLocation ? selectedLocationAddress.landmark : "",
                latitude: hasUserLocation && selectedLocationAddress.latitude ? selectedLocationAddress.latitude : "",
                longitude: hasUserLocation && selectedLocationAddress.longitude ? selectedLocationAddress.longitude : "",
                location: hasUserLocation ? selectedLocationAddress.formattedAddress : "",
                client_address: hasUserLocation ? (userData?.address || "") : "",
                ...(listingCountry && listingCountry !== "all" ? { country_id: listingCountry.id } : {}),
                plans: plans,
                image: mediaFormData.titleImage instanceof File ? mediaFormData.titleImage : "",
                documents: filteredDocuments,
                gallery_images: filteredGalleryImages,
                ...(!shouldRemoveVideo && !isUntouchedCustomVideo ? {
                    video_link: mediaFormData.videoLink || "",
                    custom_video: mediaFormData.customVideo || "",
                    ...(mediaFormData.videoLink || mediaFormData.customVideo
                        ? { video_type: resolvedSubmitVideoType }
                        : {}),
                } : {}),
                remove_plans: removeFloorsArray,
                remove_gallery_images: removeGalleryArray,
                remove_documents: removeDocArray,
                slug_id: projectFormData.projectSlug,
                translations: formattedTranslations,
                is_premium: projectFormData.isPremiumProject,
                rera_number: projectFormData.reraNumber || "",
                is_draft: isDraft,
                ...(removedMetaImage && { remove_meta_image: 1 }),
                ...(shouldRemoveVideo && { remove_video: 1 }),
            };

            const response = await postProjectApi(data);

            if (!response?.error) {
                toast.success(t(response?.message) || (isDraft ? t("projectSavedAsDraft") : t("projectUpdatedSuccessfully")));
                push(isUserRoute ? `/user/listings?tab=projects` : `/agent/projects`);
            } else {
                toast.error(t(response?.message) || t("somethingWentWrong"));
            }
        } catch (error) {
            console.error("Error updating project:", error);
            toast.error(error?.response?.data?.message || error?.message || t("somethingWentWrong"));
        } finally {
            setShowLoader(false);
            setActiveAction(null);
        }
    };

    const handleGenerateAIDescription = async () => {
        if (!isGeminiAiEnabled(websettings)) return;
        const currentTitle = translations.find(tr => tr.language_id === selectedLanguage?.id)?.title || projectFormData.projectTitle || "";
        if (!currentTitle.trim()) {
            return toast.error(t("pleaseEnterTitleFirst"));
        }
        try {
            setIsDescriptionGenerating(true);
            const locationStr = selectedLocationAddress.formattedAddress || selectedLocationAddress.address || selectedLocationAddress.area || [selectedLocationAddress.city, selectedLocationAddress.state, selectedLocationAddress.country].filter(Boolean).join(", ") || "";
            const response = await generateAIPropertyDescriptionApi({
                entity_type: "project",
                title: currentTitle,
                category_id: selectedCategory?.id,
                language_id: selectedLanguage?.id,
                project_type: projectFormData.projectType?.toLowerCase(),
                location: locationStr,
                city: selectedLocationAddress.city,
                state: selectedLocationAddress.state,
                country: selectedLocationAddress.country
            });
            if (selectedLanguage?.code === defaultLanguage) {
                setProjectFormData((prev) => ({
                    ...prev,
                    projectDescription: response?.data?.description || "",
                }));
            } else {
                handleMultiLangChange(selectedLanguage, "description", response?.data?.description || "");
            }
        } catch (error) {
            console.error("AI Description Generation Error:", error);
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
                entity_type: "project",
                title: titleForMeta,
                category_id: selectedCategory?.id,
                language_id: selectedLanguage?.id,
                project_type: projectFormData.projectType?.toLowerCase(),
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
            console.error("Failed to generate AI meta data:", error);
            toast.error(error?.message);
        } finally {
            setIsMetaDataGenerating(false);
        }
    };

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
            id: "projectDetails",
            number: 3,
            title: t("projectDetails"),
            subtitle: t("basicInformation"),
            headerTitle: t("projectDetails"),
            headerSubtitle: t("projectDetailsDesc"),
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
            id: "floorDetails",
            number: 5,
            title: t("floorDetails"),
            subtitle: t("plansAndUnits"),
            headerTitle: t("floorDetails"),
            headerSubtitle: t("floorDetailsStepSubtitle"),
        },
        {
            id: "seoSettings",
            number: 6,
            title: t("seoSettings"),
            subtitle: t("searchAndSharing"),
            headerTitle: t("seoSettings"),
            headerSubtitle: t("seoSettingsHeaderDesc"),
        },
        {
            id: "preview",
            number: 7,
            title: t("previewProject"),
            subtitle: t("reviewAndSubmit"),
            headerTitle: t("previewProject"),
            headerSubtitle: t("previewProjectDesc"),
        },
    ];

    const tabOrder = ["categories", "location", "projectDetails", "imagesVideo", "floorDetails", "seoSettings", "preview"];
    const currentStepIndex = Math.max(0, tabOrder.indexOf(activeTab));
    const currentStepInfo = steps[currentStepIndex] || steps[0];
    // The category can't change once a listing exists, so the first step is shown but never opened and Back stops at the first editable step
    const FIRST_EDITABLE_INDEX = LOCKED_TABS.length;

    const handleNextStep = () => {
        if (activeTab === "preview") {
            handleSubmitFromPreview();
            return;
        }
        handleTabChange(tabOrder[currentStepIndex + 1]);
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
                <div className="bg-card p-6 rounded-2xl shadow-card border border-border">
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
                        {t("editProject")}
                    </h1>
                    <p className="text-xs sm:text-sm font-medium text-muted-foreground leading-relaxed sm:leading-normal">
                        {t("editProjectSubtitle") || t("addProjectSubtitle")}
                    </p>
                </div>
            </div>

            {/* Main Stepper + Content Layout */}
            <div className="flex flex-col lg:flex-row gap-3 sm:gap-6 items-start">
                {/* Left Stepper Sidebar */}
                <div className="w-full lg:w-[300px] xl:w-[320px] shrink-0 bg-card rounded-2xl shadow-card border border-border p-2 sm:p-3 lg:p-3 xl:p-4 flex flex-row lg:flex-col gap-2 lg:gap-1 overflow-x-auto lg:overflow-visible no-scrollbar self-start">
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
                                className={`${isLocked ? "opacity-70 cursor-not-allowed" : ""} shrink-0 lg:w-full text-start p-2.5 sm:p-3.5 lg:p-3 xl:p-4 rounded-xl flex items-center gap-2.5 sm:gap-3.5 lg:gap-3 xl:gap-4 transition-all duration-200 cursor-pointer min-w-max lg:min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                                    isActive
                                        ? "bg-primary/10"
                                        : "bg-transparent hover:bg-muted/60"
                                }`}
                            >
                                <div
                                    className={`w-9 h-9 sm:w-11 sm:h-11 lg:w-12 lg:h-12 rounded-full border-2 border-border flex items-center justify-center shrink-0 transition-colors ${
                                        isCompleted
                                            ? "bg-primary !border-transparent text-primary-foreground"
                                            : "bg-card text-foreground"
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
                            {activeTab === "projectDetails" && (
                                <ProjectDetailsTab
                                    selectedCategory={selectedCategory}
                                    projectFormData={projectFormData}
                                    handleUpdateProjectForm={handleUpdateProjectForm}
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
                                    hideFooter={true}
                                />
                            )}

                            {activeTab === "imagesVideo" && (
                                <ImagesVideoTab
                                    showLoader={showLoader}
                                    handleCheckRequiredFields={handleCheckRequiredFields}
                                    mediaFormData={mediaFormData}
                                    setMediaFormData={setMediaFormData}
                                    isProperty={false}
                                    isEditing={true}
                                    handleRemoveGalleryImages={handleRemoveGalleryImages}
                                    handleRemoveDocuments={handleRemoveDocuments}
                                    handleTabChange={handleTabChange}
                                    isCustomVideoUpload={isCustomVideoUpload}
                                    setShouldRemoveVideo={setShouldRemoveVideo}
                                    hideFooter={true}
                                />
                            )}

                            {activeTab === "location" && (
                                <LocationComponent
                                    selectedLocationAddress={selectedLocationAddress}
                                    setSelectedLocationAddress={setSelectedLocationAddress}
                                    handleLocationSelect={handleLocationSelect}
                                    handleCheckRequiredFields={handleCheckRequiredFields}
                                    isEditing={true}
                                    listingCountry={listingCountry}
                                    hideFooter={true}
                                />
                            )}

                            {activeTab === "floorDetails" && (
                                <FloorDetails
                                    floorFormData={floorFormData}
                                    setFloorFormData={setFloorFormData}
                                    handleCheckRequiredFields={handleCheckRequiredFields}
                                    setRemovedPlans={setRemovedPlans}
                                    hideFooter={true}
                                />
                            )}

                            {activeTab === "preview" && (
                                <ProjectListingPreview
                                    formState={previewFormState}
                                    isAi={false}
                                    languages={languages}
                                    translations={translations}
                                    selectedLanguage={selectedLanguage}
                                    onSelectLanguage={setSelectedLanguage}
                                    onEdit={setEditSection}
                                    onRemoveGallery={(index) => handleRemoveGalleryImages(index, mediaFormData.galleryImages?.[index]?.id)}
                                    onAddGalleryFiles={(files) => setMediaFormData(prev => ({ ...prev, galleryImages: [...(prev.galleryImages || []), ...files] }))}
                                    onAddTitleFile={(file) => setMediaFormData(prev => ({ ...prev, titleImage: file }))}
                                    onAddOgFile={(file) => handleFillSeoFormData(null, "ogImage", file)}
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
                                    handleFillSeoFormData={handleFillSeoFormData}
                                    isProperty={false}
                                    isEditing={true}
                                    setIsRemoveOgImage={() => setRemovedMetaImage(true)}
                                    handleGenerateAIMetaData={handleGenerateAIMetaData}
                                    isMetaDataGenerating={isMetaDataGenerating}
                                    submitButtonText={listingRequestStatus === "draft" ? t("activateProject") : t("updateProject")}
                                    hideFooter={true}
                                />
                            )}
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
                                    className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-xl border border-border bg-card hover:bg-muted text-foreground font-medium text-sm sm:text-base leading-5 sm:leading-6 flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                                    onClick={() => handleUpdateProject({ isDraft: true })}
                                    disabled={showLoader}
                                    className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-xl border border-border bg-card hover:bg-muted text-foreground text-sm sm:text-base font-medium leading-5 sm:leading-6 flex justify-center items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                                    <span>{listingRequestStatus === "draft" ? t("activateProject") : t("updateProject")}</span>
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
                title={editSection ? t(PROJECT_SECTION_TITLES[editSection]) : ""}
                onClose={() => setEditSection(null)}
                onDone={handleModalDone}
            >
                {editSection && (
                    <ProjectSectionEditor
                        section={editSection}
                        isEditing
                        selectedCategory={selectedCategory}
                        // The category is fixed for an existing listing
                        hideCategory
                        projectFormData={projectFormData}
                        handleUpdateProjectForm={handleUpdateProjectForm}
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
                        handleRemoveGalleryImages={handleRemoveGalleryImages}
                        handleRemoveDocuments={handleRemoveDocuments}
                        setShouldRemoveVideo={setShouldRemoveVideo}
                        isCustomVideoUpload={isCustomVideoUpload}
                        floorFormData={floorFormData}
                        setFloorFormData={setFloorFormData}
                        setRemovedPlans={setRemovedPlans}
                        selectedLocationAddress={selectedLocationAddress}
                        setSelectedLocationAddress={setSelectedLocationAddress}
                        handleLocationSelect={handleLocationSelect}
                        seoFormData={seoFormData}
                        handleFillSeoFormData={handleFillSeoFormData}
                        setIsRemoveOgImage={() => setRemovedMetaImage(true)}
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
                isProject={true}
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

export default EditProject;
