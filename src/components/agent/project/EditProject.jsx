<<<<<<< HEAD
"use client"
import { useState, useEffect } from 'react'
import { useTranslation } from '@/components/context/TranslationContext'
import { Skeleton } from "@/components/ui/skeleton"
import { generateAIPropertyDescriptionApi, generateAIPropertyMetaDataApi, getProjectDetailsApi, getUserProjectsApi, postProjectApi } from '@/api/apiRoutes'
import toast from 'react-hot-toast'
import { generateSlug } from '@/utils/helperFunction'
import { getFirstIncompleteProjectStep } from '@/utils/draftStepHelper'
import { useSelector } from 'react-redux'
import { useRouter } from 'next/router'
import LocationComponent from '@/components/reusable-components/add-property/LocationComponent'
import ImagesVideoTab from '@/components/reusable-components/add-project/ImagesVideoTab'
import SEODetailsTab from '@/components/reusable-components/add-property/SEODetailsTab'
import ProjectDetailsTab from '@/components/reusable-components/add-project/ProjectDetailsTab'
import FloorDetails from '@/components/reusable-components/add-project/FloorDetails'
import React from 'react';
import PropertyFormShell from '@/components/agent/property/PropertyFormShell';

const EditProject = ({ params }) => {
    const router = useRouter()
    const { lang, slug } = router?.query
    // Get propertySlug from the params passed through UserRoot component
    const projectSlug = params?.[0] || slug?.split('/')[1]
    const userData = useSelector(state => state.User?.data)
    const languages = useSelector(state => state.LanguageSettings?.languages) || []
    const activeLanguage = useSelector(state => state.LanguageSettings?.active_language)
    const defaultLanguage = useSelector(state => state.LanguageSettings?.default_language)
    const countries = useSelector(state => state.CountrySettings?.countries) || []
    const t = useTranslation()
    const [activeTab, setActiveTab] = useState("projectDetails")
    const [listingCountry, setListingCountry] = useState("all")
    const [fetchedProjectData, setFetchedProjectData] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
=======
"use client";
import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from '@/components/context/TranslationContext';
import { Skeleton } from "@/components/ui/skeleton";
import { generateAIPropertyDescriptionApi, generateAIPropertyMetaDataApi, getUserProjectsApi, postProjectApi, getPackagesApi, getPaymentSettingsApi } from '@/api/apiRoutes';
import toast from 'react-hot-toast';
import { generateSlug, isGeminiAiEnabled } from '@/utils/helperFunction';
import { getListingRequiredLanguage } from '@/utils/listingCountryHelpers';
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
import { FiArrowLeft, FiArrowRight, FiCheck, FiSave } from 'react-icons/fi';

const EditProject = ({ params }) => {
    const router = useRouter();
    const { lang, slug } = router?.query;
    // Get projectSlug from the params passed through UserRoot component
    const projectSlug = params?.[0] || slug?.split('/')[1];
    const userData = useSelector(state => state.User?.data);
    const languages = useSelector(state => state.LanguageSettings?.languages) || [];
    const activeLanguage = useSelector(state => state.LanguageSettings?.active_language);
    const defaultLanguage = useSelector(state => state.LanguageSettings?.default_language);
    const t = useTranslation();
    const [activeTab, setActiveTab] = useState("projectDetails");
    const [isLoading, setIsLoading] = useState(true);
>>>>>>> stage/pre-merge-working-tree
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
        // eslint-disable-next-line react-hooks/set-state-in-effect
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
                setFetchedProjectData(projectData);

                const matchedListingCountry = projectData.country_id
                    ? countries.find(country => country.id === projectData.country_id || String(country.id) === String(projectData.country_id))
                    : null;
                if (matchedListingCountry) {
                    setListingCountry(matchedListingCountry);
                }

                setEditProjectId(projectData.id);

                // Set project form data
                const parsedProjectFormData = {
                    projectType: projectData.type || "upcoming",
                    projectTitle: projectData.title || "",
                    projectSlug: projectData.slug_id || "",
                    projectDescription: projectData.description || "",
                    isPremiumProject: projectData.is_premium === 1 || projectData.is_premium === true || projectData.is_premium === "1" || false,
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
                                description_translation_id: ""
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
                    });

                    translationsData = Object.values(translationsByLanguage);
                    setTranslations(translationsData);

                    // Determine and set initial active step (first incomplete step for drafts)
                    const initialStep = getFirstIncompleteProjectStep({
                        projectData,
                        projectFormData: {
                            projectTitle: projectData.title || "",
                            projectDescription: projectData.description || "",
                        },
                        mediaFormData: {
                            titleImage: projectData.image || null,
                        },
                        selectedLocationAddress: {
                            city: projectData.city || "",
                            state: projectData.state || "",
                            country: projectData.country || "",
                            formattedAddress: projectData.location || "",
                            latitude: projectData.latitude,
                            longitude: projectData.longitude,
                        },
                        floorFormData: projectData.plans?.map(plan => ({
                            id: plan.id,
                            floorTitle: plan.title || "",
                            floorImage: plan.document || null,
                        })) || [],
                        selectedCategory: projectData.category,
                        translations: translationsData,
                        listingCountry: matchedListingCountry || "all",
                        languages,
                        defaultLanguage,
                        countries,
                        isDraft: projectData.request_status === "draft",
                    });
                    setActiveTab(initialStep);
                } else {
                    setTranslations([]);
                    const initialStep = getFirstIncompleteProjectStep({
                        projectData,
                        projectFormData: {
                            projectTitle: projectData.title || "",
                            projectDescription: projectData.description || "",
                        },
                        mediaFormData: {
                            titleImage: projectData.image || null,
                        },
                        selectedLocationAddress: {
                            city: projectData.city || "",
                            state: projectData.state || "",
                            country: projectData.country || "",
                            formattedAddress: projectData.location || "",
                            latitude: projectData.latitude,
                            longitude: projectData.longitude,
                        },
                        floorFormData: projectData.plans?.map(plan => ({
                            id: plan.id,
                            floorTitle: plan.title || "",
                            floorImage: plan.document || null,
                        })) || [],
                        selectedCategory: projectData.category,
                        translations: [],
                        listingCountry: matchedListingCountry || "all",
                        languages,
                        defaultLanguage,
                        countries,
                        isDraft: projectData.request_status === "draft",
                    });
                    setActiveTab(initialStep);
                }
<<<<<<< HEAD
=======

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
>>>>>>> stage/pre-merge-working-tree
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
            // eslint-disable-next-line react-hooks/set-state-in-effect
            handleFetchProjectDetails();
        }
    }, [projectSlug]);

    // Initialize selected language when translations are loaded
    useEffect(() => {
        if (translations.length > 0 && !selectedLanguage) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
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

                if (!projectFormData.projectTitle) {
                    toast.error(t("projectTitleIsRequired"));
                    missingFields = true;
                    break;
                }

                if (!projectFormData.projectDescription) {
                    toast.error(t("projectDescriptionIsRequired"));
                    missingFields = true;
                    break;
                }

                {
                    const countryRequiredLangObj = getListingRequiredLanguage({
                        listingCountry: listingCountry !== "all" ? listingCountry : null,
                        languages,
                        defaultLanguageCode: defaultLanguage
                    });
                    const requiredLangObj = countryRequiredLangObj;

                    if (requiredLangObj) {
                        const activeTranslation = translations.find(tr => tr.language_id === requiredLangObj.id);
                        if (!activeTranslation?.title) {
                            toast.error(`${t("titleRequiredInLanguage")} ${requiredLangObj.name}`.trim());
                            missingFields = true;
                            break;
                        }
                        if (!activeTranslation?.description) {
                            toast.error(`${t("descriptionRequiredInLanguage")} ${requiredLangObj.name}`.trim());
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
        }
    };

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [activeTab]);

    const handleTabChange = (value) => {
        const tabOrder = ["projectDetails", "imagesVideo", "location", "floorDetails", "seoSettings"];
        const currentIndex = tabOrder.indexOf(activeTab);
        const targetIndex = tabOrder.indexOf(value);

        if (targetIndex <= currentIndex) {
            setActiveTab(value);
            setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
            return;
        }

        handleCheckRequiredFields(activeTab, value);
        setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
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

<<<<<<< HEAD
    const handleUpdateProject = async (options = {}) => {
        const { isDraft = false } = options;
        try {
            setShowLoader(true);
            if (isDraft) {
                if (!selectedCategory || !selectedCategory.id) {
                    toast.error(t("pleaseSelectCategory") || "Please select a category");
                    setShowLoader(false);
=======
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
            router?.push(isUserRoute ? `/subscription-plan?lang=${lang}` : `/agent/packages?lang=${lang}`);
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
>>>>>>> stage/pre-merge-working-tree
                    return false;
                }
                const currentTitle = projectFormData.projectTitle?.trim();
                if (!currentTitle) {
<<<<<<< HEAD
                    toast.error(t("projectTitleRequired") || "Project title is required");
                    setShowLoader(false);
                    return false;
                }
            }
            const plans = []; // Initialize an empty array for plans
=======
                    toast.error(t("projectTitleIsRequired"));
                    setShowLoader(false);
                    setActiveAction(null);
                    return false;
                }
            }

            const plans = [];
>>>>>>> stage/pre-merge-working-tree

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
                description: translation.description || ""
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
                is_draft: isDraft,
                ...(removedMetaImage && { remove_meta_image: 1 }),
                ...(shouldRemoveVideo && { remove_video: 1 }),
<<<<<<< HEAD
                certification_number: projectFormData.certificationNumber,
                certification_status: projectFormData.certificationStatus || 'unverified',
                certification_url: projectFormData.certificationUrl,
                ...((listingCountry && listingCountry !== "all")
                    ? { country_id: listingCountry.id }
                    : (fetchedProjectData?.country_id ? { country_id: fetchedProjectData.country_id } : {})),
                is_draft: isDraft
=======
>>>>>>> stage/pre-merge-working-tree
            };

            const response = await postProjectApi(data);

            if (!response?.error) {
                toast.success(t(response?.message) || (isDraft ? t("projectSavedAsDraft") : t("projectUpdatedSuccessfully")));
<<<<<<< HEAD
                // Redirect to projects listing
                router.push(router?.asPath?.includes("/user") ? `/user/listings?tab=projects&lang=${lang}` : `/agent/projects?lang=${lang}`);
=======
                router.push(isUserRoute ? `/user/listings?tab=projects&lang=${lang}` : `/agent/projects?lang=${lang}`);
>>>>>>> stage/pre-merge-working-tree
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
            const response = await generateAIPropertyDescriptionApi({
                entity_type: "project",
                title: currentTitle,
                category_id: selectedCategory?.id,
                language_id: selectedLanguage?.id,
                project_type: projectFormData.projectType?.toLowerCase(),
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
        if (!projectFormData.projectTitle?.trim()) {
            return toast.error(t("pleaseEnterTitleFirst"));
        }
        try {
            setIsMetaDataGenerating(true);
            const response = await generateAIPropertyMetaDataApi({
                entity_type: "project",
                title: projectFormData.projectTitle || "",
                category_id: selectedCategory?.id,
                language_id: selectedLanguage?.id,
                project_type: projectFormData.projectType?.toLowerCase(),
                city: selectedLocationAddress.city,
                state: selectedLocationAddress.state,
                country: selectedLocationAddress.country
            });
            const data = response?.data;
            setSeoFormData((prev) => ({
                ...prev,
                metaTitle: data?.meta_title || "",
                metaKeywords: data?.meta_keywords || "",
                metaDescription: data?.meta_description || "",
            }));
        } catch (error) {
            console.error("Failed to generate AI meta data:", error);
            toast.error(error?.message);
        } finally {
            setIsMetaDataGenerating(false);
        }
    };

<<<<<<< HEAD
=======
    const steps = [
        {
            id: "projectDetails",
            number: 1,
            title: t("projectDetails"),
            subtitle: t("basicInformation"),
            headerTitle: t("projectDetails"),
            headerSubtitle: t("projectDetailsDesc"),
        },
        {
            id: "imagesVideo",
            number: 2,
            title: t("imagesVideo"),
            subtitle: t("photoAndMedia"),
            headerTitle: t("imagesVideo"),
            headerSubtitle: t("imagesVideoHeaderDesc"),
        },
        {
            id: "location",
            number: 3,
            title: t("location"),
            subtitle: t("addressAndMap"),
            headerTitle: t("location"),
            headerSubtitle: t("locationHeaderDesc"),
        },
        {
            id: "floorDetails",
            number: 4,
            title: t("floorDetails"),
            subtitle: t("plansAndUnits"),
            headerTitle: t("floorDetails"),
            headerSubtitle: t("floorDetailsStepSubtitle"),
        },
        {
            id: "seoSettings",
            number: 5,
            title: t("seoSettings"),
            subtitle: t("searchAndSharing"),
            headerTitle: t("seoSettings"),
            headerSubtitle: t("seoSettingsHeaderDesc"),
        },
    ];

    const tabOrder = ["projectDetails", "imagesVideo", "location", "floorDetails", "seoSettings"];
    const currentStepIndex = Math.max(0, tabOrder.indexOf(activeTab));
    const currentStepInfo = steps[currentStepIndex] || steps[0];

    const handleNextStep = () => {
        if (currentStepIndex < tabOrder.length - 1) {
            const nextTab = tabOrder[currentStepIndex + 1];
            handleCheckRequiredFields(activeTab, nextTab);
        } else {
            handleCheckRequiredFields("seoSettings", "submit");
        }
    };

    const handlePrevStep = () => {
        if (currentStepIndex > 0) {
            const prevTab = tabOrder[currentStepIndex - 1];
            setActiveTab(prevTab);
            setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
        }
    };

>>>>>>> stage/pre-merge-working-tree
    if (isLoading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-8 w-64" />
                <div className="bg-white p-6 rounded-2xl border newBorderColor">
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
<<<<<<< HEAD
        <PropertyFormShell
            title={t("editProject")}
            tabItems={tabItems}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            showRoundedBorders={router?.asPath?.includes("/user")}
        >
            {activeTab === "projectDetails" && (
                <div className="flex flex-col gap-6 md:gap-14">
                    <ProjectDetailsTab
                        selectedCategory={selectedCategory}
                        projectFormData={projectFormData}
                        handleUpdateProjectForm={handleUpdateProjectForm}
                        handleCheckRequiredFields={handleCheckRequiredFields}
                        isEditing={true}
                        disableCategoryChange={true}
                        selectedLanguage={selectedLanguage}
                        setSelectedLanguage={setSelectedLanguage}
                        languages={languages}
                        translations={translations}
                        handleMultiLangChange={handleMultiLangChange}
                        handleGenerateAIDescription={handleGenerateAIDescription}
                        isDescriptionGenerating={isDescriptionGenerating}
                        listingCountry={listingCountry}
                        setListingCountry={setListingCountry}
                    />
=======
        <div className="space-y-6">
            {/* Top Page Header / Breadcrumbs */}
            <div className="flex items-start gap-3 sm:gap-4">
                {isUserRoute && (
                    <button
                        type="button"
                        onClick={() => router.back()}
                        aria-label={t("back")}
                        className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg brandBg text-white flex items-center justify-center shrink-0 hover:opacity-90 transition-opacity cursor-pointer mt-0.5"
                    >
                        <FiArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 rtl:rotate-180" />
                    </button>
                )}
                <div className="flex flex-col gap-1 sm:gap-1.5 items-start justify-center">
                    <h1 className="text-xl sm:text-2xl font-bold brandColor leading-tight">
                        {t("editProject")}
                    </h1>
                    <p className="text-xs sm:text-sm font-medium leadColor leading-relaxed sm:leading-normal">
                        {t("editProjectSubtitle") || t("addProjectSubtitle")}
                    </p>
>>>>>>> stage/pre-merge-working-tree
                </div>
            </div>

            {/* Main Stepper + Content Layout */}
            <div className="flex flex-col lg:flex-row gap-6 items-start">
                {/* Left Stepper Sidebar */}
                <div className="w-full lg:w-[300px] xl:w-[320px] shrink-0 bg-white rounded-2xl md:rounded-3xl border newBorderColor p-2 sm:p-3 lg:p-3 xl:p-4 flex flex-row lg:flex-col gap-2 lg:gap-1 overflow-x-auto lg:overflow-visible no-scrollbar self-start">
                    {steps.map((step, index) => {
                        const isActive = activeTab === step.id;
                        const isCompleted = index < currentStepIndex;
                        return (
                            <button
                                key={step.id}
                                type="button"
                                onClick={() => handleTabChange(step.id)}
                                className={`shrink-0 lg:w-full text-left p-2.5 sm:p-3.5 lg:p-3 xl:p-4 rounded-xl lg:rounded-2xl flex items-center gap-2.5 sm:gap-3.5 lg:gap-3 xl:gap-4 transition-all duration-200 cursor-pointer min-w-max lg:min-w-0 ${
                                    isActive
                                        ? "primaryBgLight12"
                                        : "bg-transparent hover:bg-neutral-50/60"
                                }`}
                            >
                                <div
                                    className={`w-9 h-9 sm:w-11 sm:h-11 lg:w-12 lg:h-12 rounded-full border-2 newBorderColor flex items-center justify-center shrink-0 transition-colors ${
                                        isCompleted
                                            ? "primaryBg !border-transparent text-white"
                                            : "bg-white brandColor"
                                    }`}
                                >
                                    {isCompleted ? (
                                        <FiCheck className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white stroke-[2.5]" />
                                    ) : (
                                        <span className="text-sm sm:text-base font-bold">
                                            {step.number}
                                        </span>
                                    )}
                                </div>
                                <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                                    <p
                                        className={`text-xs sm:text-sm lg:text-base font-bold leading-tight whitespace-nowrap lg:truncate ${
                                            isActive ? "primaryColor" : "brandColor"
                                        }`}
                                    >
                                        {step.title}
                                    </p>
                                    <p className="text-[11px] sm:text-xs lg:text-sm font-medium leading-tight leadColor whitespace-nowrap lg:truncate hidden sm:block">
                                        {step.subtitle}
                                    </p>
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Right Form Step Card */}
                <div className="flex-1 min-w-0 w-full bg-white rounded-2xl border newBorderColor flex flex-col justify-between min-h-[580px] overflow-hidden">
                    <div>
                        {/* Step Card Header */}
                        <div className="w-full p-3 sm:p-4 border-b newBorderColor flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                            <div className="flex-1 flex flex-col justify-start items-start gap-1">
                                <h2 className="brandColor text-lg sm:text-xl font-bold leading-tight sm:leading-6">
                                    {currentStepInfo.headerTitle}
                                </h2>
                                <p className="leadColor text-sm sm:text-base font-medium leading-5 sm:leading-6">
                                    {currentStepInfo.headerSubtitle}
                                </p>
                            </div>
                            <div className="px-3 py-1 sm:px-4 sm:py-1 primaryBgLight12 rounded-full flex justify-center items-center shrink-0 self-start sm:self-auto">
                                <span className="primaryColor text-xs sm:text-sm font-bold leading-4 tracking-wider uppercase">
                                    {t("step")} {currentStepInfo.number} {t("of")} 5
                                </span>
                            </div>
                        </div>

                        {/* Step Body Content */}
                        <div className="p-3 sm:p-4 w-full flex-1 bg-white flex flex-col justify-start items-start gap-3 sm:gap-4">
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

<<<<<<< HEAD
            {activeTab === "seoSettings" && (
                <SEODetailsTab
                    showLoader={showLoader}
                    handleSubmit={() => handleUpdateProject({ isDraft: false })}
                    handleSaveAsDraft={() => handleUpdateProject({ isDraft: true })}
                    handleTabChange={handleTabChange}
                    seoFormData={seoFormData}
                    handleFillSeoFormData={handleFillSeoFormData}
                    isProperty={false}
                    isEditing={true}
                    setIsRemoveOgImage={() => setRemovedMetaImage(true)}
                    handleGenerateAIMetaData={handleGenerateAIMetaData}
                    isMetaDataGenerating={isMetaDataGenerating}
                    submitButtonText={listingRequestStatus === "draft" ? t("activateProject") : t("updateProject")}
                />
            )}
        </PropertyFormShell>
    )
}
=======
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
>>>>>>> stage/pre-merge-working-tree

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

                            {activeTab === "seoSettings" && (
                                <SEODetailsTab
                                    showLoader={showLoader}
                                    handleSubmit={() => handleSubmitWithPackageCheck()}
                                    handleTabChange={handleTabChange}
                                    seoFormData={seoFormData}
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
                    <div className="w-full p-3 sm:p-4 border-t newBorderColor flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 bg-white mt-auto">
                        <div className="w-full sm:w-auto">
                            {currentStepIndex > 0 ? (
                                <button
                                    type="button"
                                    onClick={handlePrevStep}
                                    disabled={showLoader}
                                    className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-lg border brandBorder brandColor font-medium text-sm sm:text-base leading-5 sm:leading-6 flex items-center justify-center gap-1.5 hover:bg-neutral-50 transition-colors disabled:opacity-50 cursor-pointer"
                                >
                                    <FiArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 brandColor rtl:rotate-180" />
                                    <span>{t("back")}</span>
                                </button>
                            ) : (
                                <div className="hidden sm:block" />
                            )}
                        </div>

                        <div className="flex flex-col sm:flex-row items-center justify-end gap-2.5 w-full sm:w-auto">
                            <button
                                type="button"
                                onClick={() => handleUpdateProject({ isDraft: true })}
                                disabled={showLoader}
                                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-lg border brandBorder brandColor text-sm sm:text-base font-medium leading-5 sm:leading-6 flex justify-center items-center gap-1.5 hover:bg-neutral-50 transition-colors disabled:opacity-50 cursor-pointer"
                            >
                                {showLoader && activeAction === "draft" ? (
                                    <div className="flex items-center gap-2">
                                        <svg className="animate-spin h-4 w-4 brandColor" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <span>{t("processing")}</span>
                                    </div>
                                ) : (
                                    <>
                                        <FiSave className="w-4 h-4 brandColor" />
                                        <span>{t("saveAsDraft")}</span>
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={handleNextStep}
                                disabled={showLoader}
                                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 brandBg rounded-lg text-white text-sm sm:text-base font-medium leading-5 sm:leading-6 flex justify-center items-center gap-1.5 hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
                            >
                                {showLoader && activeAction === "submit" ? (
                                    <div className="flex items-center gap-2">
                                        <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <span>{t("processing")}</span>
                                    </div>
                                ) : activeTab === "seoSettings" ? (
                                    <span>{listingRequestStatus === "draft" ? t("activateProject") : t("updateProject")}</span>
                                ) : (
                                    <>
                                        <span>{t("continue")}</span>
                                        <FiArrowRight className="w-4 h-4 text-white rtl:rotate-180" />
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <PayAsYouGoModal
                isOpen={showPayAsYouGoModal}
                onClose={clearPayAsYouGoFlow}
                payAsYouGoData={payAsYouGoData}
                onContinuePayment={() => setShowPaymentSelection(true)}
                onViewMorePlans={() => {
                    clearPayAsYouGoFlow();
                    router.push(isUserRoute ? `/subscription-plan?lang=${lang}` : `/agent/packages?lang=${lang}`);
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
                websettings={websettings}
                onPaymentSuccess={handlePayAsYouGoPaymentSuccess}
                onPaymentFailed={clearPayAsYouGoFlow}
            />
        </div>
    );
};

export default EditProject;