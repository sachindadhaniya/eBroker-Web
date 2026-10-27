"use client";
import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from '@/components/context/TranslationContext';
import { PropertyCategoryCardSkeleton } from '@/components/skeletons';
import { generateAIPropertyDescriptionApi, generateAIPropertyMetaDataApi, getCategoriesApi, postProjectApi, getPaymentSettingsApi, getPackagesApi } from '@/api/apiRoutes';
import ImageWithPlaceholder from '@/components/image-with-placeholder/ImageWithPlaceholder';
import toast from 'react-hot-toast';
import { generateSlug, isGeminiAiEnabled } from '@/utils/helperFunction';
import { getListingRequiredLanguage } from '@/utils/listingCountryHelpers';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import LocationComponent from '@/components/reusable-components/add-property/LocationComponent';
import ImagesVideoTab from '@/components/reusable-components/add-project/ImagesVideoTab';
import SEODetailsTab from '@/components/reusable-components/add-property/SEODetailsTab';
import ProjectDetailsTab from '@/components/reusable-components/add-project/ProjectDetailsTab';
import FloorDetails from '@/components/reusable-components/add-project/FloorDetails';
import Swal from 'sweetalert2';
import successMark from '@/assets/SuccessTick.gif';
import { checkPackageAvailable } from '@/utils/checkPackages/checkPackage';
import { PackageTypes } from '@/utils/checkPackages/packageTypes';
import PayAsYouGoModal from '@/components/modal/PayAsYouGoModal';
import PaymentSelectionModalWrapper from '@/components/modal/PaymentSelectionModalWrapper';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { AiOutlineClose } from 'react-icons/ai';
import { FiArrowLeft, FiArrowRight, FiCheck, FiSave } from 'react-icons/fi';
import { HiOutlineSquares2X2 } from 'react-icons/hi2';

const AddProject = () => {
    const router = useRouter();
    const { lang } = router?.query;

<<<<<<< HEAD
    const userData = useSelector(state => state.User?.data)
    const languages = useSelector(state => state.LanguageSettings?.languages) || []
    const activeLanguage = useSelector(state => state.LanguageSettings?.active_language)
    const defaultLanguage = useSelector(state => state.LanguageSettings?.default_language)
    const activeCountry = useSelector(state => state.CountrySettings?.active_country)
    const countries = useSelector(state => state.CountrySettings?.countries) || []
    const websettings = useSelector(state => state.WebSetting?.data)
    const currentLocation = useSelector((state) => state.location);

    const t = useTranslation()
    const [activeTab, setActiveTab] = useState("categories")
    const [listingCountry, setListingCountry] = useState(() => {
        if (activeCountry?.id && countries.length > 0) {
            return countries.find(c => c.id === activeCountry.id || String(c.id) === String(activeCountry.id)) || "all";
        }
        return "all";
    });

    useEffect(() => {
        if (activeCountry?.id && countries.length > 0) {
            const matched = countries.find(c => c.id === activeCountry.id || String(c.id) === String(activeCountry.id));
            if (matched) setListingCountry(matched);
        }
    }, [activeCountry, countries]);
=======
    const userData = useSelector(state => state.User?.data);
    const languages = useSelector(state => state.LanguageSettings?.languages) || [];
    const activeLanguage = useSelector(state => state.LanguageSettings?.active_language);
    const defaultLanguage = useSelector(state => state.LanguageSettings?.default_language);
    const websettings = useSelector(state => state.WebSetting?.data);
    const currentLocation = useSelector((state) => state.location);

    const t = useTranslation();
    const [activeTab, setActiveTab] = useState("categories");
>>>>>>> stage/pre-merge-working-tree
    const [showPayAsYouGoModal, setShowPayAsYouGoModal] = useState(false);
    const [showViewPlansConfirmDialog, setShowViewPlansConfirmDialog] = useState(false);
    const [isCheckingPackage, setIsCheckingPackage] = useState(false);
    const [payAsYouGoData, setPayAsYouGoData] = useState(null);
    const [isPayAsYouGoProcessing, setIsPayAsYouGoProcessing] = useState(false);
    const [isDraftBeforeViewPlansProcessing, setIsDraftBeforeViewPlansProcessing] = useState(false);
    const [hasPendingPayAsYouGoSubmission, setHasPendingPayAsYouGoSubmission] = useState(false);

    // Payment modal state
    const [paymentSettingsData, setPaymentSettingsData] = useState([]);
    const [showPaymentSelection, setShowPaymentSelection] = useState(false);
    const [paymentLoading, setPaymentLoading] = useState(false);

    const [isCategoriesLoading, setIsCategoriesLoading] = useState(true);
    const [isFetchingMore, setIsFetchingMore] = useState(false);
    const [categories, setCategories] = useState([]);
    const [hasMoreCategories, setHasMoreCategories] = useState(false);
    const limit = 12;
    const [offset, setOffset] = useState(0);
    const [showLoader, setShowLoader] = useState(false);
    // Which footer action is in flight — drives which button shows its own spinner
    // (Back/Save as draft/Continue all still disable together while any action runs).
    const [activeAction, setActiveAction] = useState(null); // 'draft' | 'submit' | null
    const [isDescriptionGenerating, setIsDescriptionGenerating] = useState(false);
    const [isMetaDataGenerating, setIsMetaDataGenerating] = useState(false);

    const activeCountry = useSelector(state => state.CountrySettings?.active_country);
    const countries = useSelector(state => state.CountrySettings?.countries) || [];

    const isCustomVideoUpload = websettings?.show_direct_video_upload === "1";

    // Find the active language object from the languages array
    const activeLanguageObj = useMemo(() => {
        if (!activeLanguage || !languages.length) return null;
        return languages.find(l => l.code === activeLanguage) || null;
    }, [activeLanguage, languages]);

    const [selectedLanguage, setSelectedLanguage] = useState(activeLanguageObj || activeLanguage || "English");
    const [translations, setTranslations] = useState([]);

    // Country the listing is published under. Defaults to header active country if set, else "all" (shows placeholder)
    const [listingCountry, setListingCountry] = useState(() => {
        if (activeCountry?.id && countries.length > 0) {
            return countries.find(c => c.id === activeCountry.id || String(c.id) === String(activeCountry.id)) || "all";
        }
        return "all";
    });

    useEffect(() => {
        if (activeCountry?.id && countries.length > 0) {
            const matched = countries.find(c => c.id === activeCountry.id || String(c.id) === String(activeCountry.id));
            if (matched) {
                // eslint-disable-next-line react-hooks/set-state-in-effect
                setListingCountry(matched);
            }
        } else if (!activeCountry?.id) {
            setListingCountry("all");
        }
    }, [activeCountry, countries]);

    // Keep the selected language tab in sync when the site language changes
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
    }, [activeLanguageObj, activeLanguage]);

    const isUserRoute = router?.asPath?.includes("/user/");

    // Form States
    const [selectedCategory, setSelectedCategory] = useState("");

    const [projectFormData, setProjectFormData] = useState({
        projectType: "upcoming",
        projectTitle: "",
        projectSlug: "",
        projectDescription: "",
        isPremiumProject: false
    });

    const [seoFormData, setSeoFormData] = useState({
        metaTitle: "",
        metaKeywords: "",
        metaDescription: "",
        ogImage: null
    });

    const [floorFormData, setFloorFormData] = useState([
        { floorTitle: '', floorImage: null }
    ]);

    const [mediaFormData, setMediaFormData] = useState({
        titleImage: null,
        galleryImages: [],
        documents: [],
        videoLink: "",
        customVideo: null,
        videoType: 'youtubeLink'
    });

    const [selectedLocationAddress, setSelectedLocationAddress] = useState({
        city: "",
        state: "",
        country: "",
        formattedAddress: "",
        latitude: "",
        longitude: "",
    });

    // Handle country changes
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

    // Translations handler
    const handleMultiLangChange = (language, field, value) => {
        const langId = typeof language === 'object' ? language.id : language;
        const langCode = typeof language === 'object' ? language.code : language;

        setTranslations(prev => {
            const existingIndex = prev.findIndex(item =>
                item.language_id === langId || item.language === langCode
            );

            if (existingIndex >= 0) {
                const updated = [...prev];
                updated[existingIndex] = {
                    ...updated[existingIndex],
                    language_id: langId,
                    language_code: langCode,
                    [field]: value
                };
                return updated;
            } else {
                return [
                    ...prev,
                    {
                        language_id: langId,
                        language_code: langCode,
                        [field]: value
                    }
                ];
            }
        });
    };

    // Project Details Form Handlers
    const handleUpdateProjectForm = (e) => {
        if (e && e.target) {
            const { name, value, type, checked } = e.target;
            const fieldValue = type === 'checkbox' ? checked : value;

            if (name === "projectTitle") {
                const autoSlug = generateSlug(fieldValue);
                setProjectFormData(prev => ({
                    ...prev,
                    projectTitle: fieldValue,
                    projectSlug: autoSlug
                }));
            } else {
                setProjectFormData(prev => ({
                    ...prev,
                    [name]: fieldValue
                }));
            }
        }
    };

    // Media Form Handlers
    const handleRemoveGalleryImages = (index) => {
        setMediaFormData(prev => {
            const updated = [...prev.galleryImages];
            updated.splice(index, 1);
            return {
                ...prev,
                galleryImages: updated
            };
        });
    };

    const handleRemoveDocuments = (index) => {
        setMediaFormData(prev => {
            const updated = [...prev.documents];
            updated.splice(index, 1);
            return {
                ...prev,
                documents: updated
            };
        });
    };

    // SEO Form Handlers
    const handleFillSeoFormData = (e, customName, customValue) => {
        if (customName) {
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
            case "categories":
                if (!selectedCategory) {
                    toast.error(t("pleaseSelectCategory"));
                    missingFields = true;
                }
                break;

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

            case "imagesVideo":
                if (!mediaFormData.titleImage) {
                    toast.error(t("projectTitleImageIsRequired"));
                    missingFields = true;
                    break;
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

            case "seoSettings":
                if (!missingFields && (nextTab === "submit" || !nextTab)) {
                    handleSubmitWithPackageCheck();
                    return;
                }
                break;

            default:
                break;
        }

        if (!missingFields) {
            if (nextTab === "submit" || (!nextTab && currentTab === "seoSettings")) {
                handleSubmitWithPackageCheck();
            } else if (nextTab) {
                setActiveTab(nextTab);
            }
        }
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
                setCategories(res.data);
            } else {
                setCategories(prev => [...prev, ...res.data]);
            }

            setHasMoreCategories(res.data.length >= limit);
        } catch (error) {
            console.error("Failed to fetch categories:", error);
        } finally {
            setIsCategoriesLoading(false);
            setIsFetchingMore(false);
        }
    };

    const handleLoadMoreCategories = async () => {
        if (!isFetchingMore && hasMoreCategories) {
            const newOffset = offset + limit;
            setOffset(newOffset);
            await handleFetchCategories(newOffset, false);
        }
    };

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [activeTab]);

    const handleTabChange = (value) => {
        const tabOrder = ["categories", "projectDetails", "imagesVideo", "location", "floorDetails", "seoSettings"];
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

    const handleSelectCategory = (category) => {
        setSelectedCategory(category);
        setActiveTab("projectDetails");
        setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
    };

    const handleRemoveCategory = () => {
        setSelectedCategory(null);
        setActiveTab("categories");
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

    useEffect(() => {
        if (activeTab === "categories" && categories.length === 0) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            handleFetchCategories(0, true);
        }
    }, [activeTab]);

    useEffect(() => {
        const fetchPaymentSettings = async () => {
            try {
                const res = await getPaymentSettingsApi();
                if (!res?.error) {
                    setPaymentSettingsData(res?.data || []);
                }
            } catch (err) {
                console.error("Error fetching payment settings:", err);
            }
        };
        fetchPaymentSettings();
    }, []);

    // Check package before submitting
    const handleSubmitWithPackageCheck = async () => {
        if (isCheckingPackage) return; // Prevent double submit
        if (hasPendingPayAsYouGoSubmission) {
            setShowPayAsYouGoModal(false);
            setShowPaymentSelection(true);
            return;
        }
        setIsCheckingPackage(true);
        try {
            const isAvailable = await checkPackageAvailable(PackageTypes.PROJECT_LIST);
            if (!isAvailable) {
                // Fetch packages to get pay_as_you_go data
                let payAsYouGoList = [];
                let projectPayAsYouGo = [];
                try {
                    const packagesRes = await getPackagesApi();
                    payAsYouGoList = packagesRes?.pay_as_you_go || [];
                    projectPayAsYouGo = payAsYouGoList.find(
                        (item) => item.type === "project" && item.status === 1
                    );
                    setPayAsYouGoData(projectPayAsYouGo || []);
                } catch (err) {
                    console.error("Error fetching pay as you go data:", err);
                    setPayAsYouGoData([]);
                }

                if (payAsYouGoList?.length !== 0 && isUserRoute) {
                    setHasPendingPayAsYouGoSubmission(true);
                    setShowPayAsYouGoModal(true);
                } else {
                    setHasPendingPayAsYouGoSubmission(false);
                    setShowPayAsYouGoModal(false);
                    router?.push(isUserRoute ? `/subscription-plan?lang=${lang}` : `/agent/packages?lang=${lang}`);
                }
                return;
            }
            // Package available — proceed to submit
            handlePostProject();
        } catch (error) {
            console.error("Error checking package:", error);
            toast.error(t("somethingWentWrong"));
        } finally {
            setIsCheckingPackage(false);
        }
    };

    const handlePendingPayAsYouGoSubmission = async () => {
        if (!hasPendingPayAsYouGoSubmission) {
            return false;
        }

        setHasPendingPayAsYouGoSubmission(false);
        setShowPaymentSelection(false);
        setShowPayAsYouGoModal(false);

        const submitted = await handlePostProject(null, { showSwal: true, isDraft: false });
        return submitted;
    };

    const handleViewMorePlansClick = () => {
        setShowPayAsYouGoModal(false);
        setShowViewPlansConfirmDialog(true);
    };

    const handleViewMorePlansWithDraft = async () => {
        if (isDraftBeforeViewPlansProcessing) return;

        setIsDraftBeforeViewPlansProcessing(true);
        try {
            const submitted = await handlePostProject(null, { showSwal: false, isDraft: true });
            if (submitted) {
                setShowViewPlansConfirmDialog(false);
                router.push(isUserRoute ? "/subscription-plan" : "/agent/packages");
            }
        } finally {
            setIsDraftBeforeViewPlansProcessing(false);
        }
    };

    const handleViewMorePlansWithoutDraft = () => {
        setShowViewPlansConfirmDialog(false);
        router.push(isUserRoute ? "/subscription-plan" : "/agent/packages");
    };

    const handleViewPlansDialogChange = (open) => {
        setShowViewPlansConfirmDialog(open);

        if (!open) {
            setHasPendingPayAsYouGoSubmission(false);
            setIsDraftBeforeViewPlansProcessing(false);
        }
    };

    // Close payment selection modal
    const handlePaymentSelectionClose = () => {
        setShowPaymentSelection(false);
        setShowPayAsYouGoModal(false);
    };

    // AI Generators
    const handleGenerateAIDescription = async () => {
        if (!isGeminiAiEnabled(websettings)) return;
        const currentTitle = translations.find(tr => tr.language_id === selectedLanguage?.id)?.title || projectFormData.projectTitle || "";
        if (!currentTitle.trim()) {
            return toast.error(t("pleaseEnterTitleFirst"));
        }
        setIsDescriptionGenerating(true);
        try {
            const res = await generateAIPropertyDescriptionApi({
                entity_type: "project",
                title: currentTitle,
                category_id: selectedCategory?.id,
                language_id: selectedLanguage?.id,
                project_type: projectFormData.projectType?.toLowerCase(),
                city: selectedLocationAddress.city,
                state: selectedLocationAddress.state,
                country: selectedLocationAddress.country
            });
            if (res?.data) {
                if (!selectedLanguage || selectedLanguage?.code === defaultLanguage) {
                    setProjectFormData(prev => ({
                        ...prev,
                        projectDescription: res.data?.description || ""
                    }));
                } else {
                    handleMultiLangChange(selectedLanguage, "description", res.data?.description || "");
                }
                toast.success(res?.message);
            }
        } catch (error) {
            console.error("Failed to generate description:", error);
            toast.error(t("somethingWentWrong"));
        } finally {
            setIsDescriptionGenerating(false);
        }
    };

    const handleGenerateAIMetaData = async () => {
        if (!isGeminiAiEnabled(websettings)) return;
        if (!projectFormData.projectTitle?.trim()) {
            return toast.error(t("pleaseEnterTitleFirst"));
        }
        setIsMetaDataGenerating(true);
        try {
            const res = await generateAIPropertyMetaDataApi({
                entity_type: "project",
                title: projectFormData.projectTitle,
                location: selectedLocationAddress.formattedAddress,
                city: selectedLocationAddress.city,
                state: selectedLocationAddress.state,
                country: selectedLocationAddress.country
            });
            if (res?.data) {
                setSeoFormData(prev => ({
                    ...prev,
                    metaTitle: res.data.meta_title || prev.metaTitle,
                    metaKeywords: res.data.meta_keywords || prev.metaKeywords,
                    metaDescription: res.data.meta_description || prev.metaDescription
                }));
                toast.success(res?.message);
            }
        } catch (error) {
            console.error("Failed to generate meta data:", error);
            toast.error(t("somethingWentWrong"));
        } finally {
            setIsMetaDataGenerating(false);
        }
    };

    // Post Project Handler
    const handlePostProject = async (packageId = null, options = {}) => {
        let isDraft = false;
        let showSwal = true;

        if (typeof packageId === "object" && packageId !== null) {
            isDraft = packageId.isDraft ?? false;
            showSwal = packageId.showSwal ?? true;
            packageId = null;
        } else if (typeof options === "object" && options !== null) {
            isDraft = options.isDraft ?? false;
            showSwal = options.showSwal ?? true;
        }

        if (userData?.is_demo === "1") {
            Swal.fire({
                title: t("opps"),
                text: t("notAllowdDemo"),
                icon: "warning",
                showCancelButton: false,
                customClass: {
                    confirmButton: 'Swal-confirm-buttons',
                },
                confirmButtonText: t("ok"),
            });
            return false;
        }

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
                const currentTitle = projectFormData.projectTitle?.trim();
                if (!currentTitle) {
                    toast.error(t("projectTitleIsRequired"));
                    setShowLoader(false);
                    setActiveAction(null);
                    return false;
                }
            }

            const plans = [];
            if (Array.isArray(floorFormData)) {
                for (const field of floorFormData) {
                    if (field.floorTitle || field.floorImage) {
                        plans.push({
                            id: field.id || "",
                            title: field.floorTitle || "",
                            document: field.floorImage || null
                        });
                    }
                }
            }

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

            const resolvedSubmitVideoType = mediaFormData.customVideo
                ? "customVideo"
                : (mediaFormData.videoType === "vimeoLink" ? "vimeoLink" : "youtubeLink");

            const data = {
                category_id: selectedCategory?.id,
                title: projectFormData.projectTitle,
                description: projectFormData.projectDescription,
                slug_id: projectFormData.projectSlug,
                type: projectFormData.projectType,
                is_premium: projectFormData.isPremiumProject,

                // Location Details
                city: hasUserLocation ? selectedLocationAddress.city : "",
                state: hasUserLocation ? selectedLocationAddress.state : "",
                country: hasUserLocation ? selectedLocationAddress.country : "",
                location: hasUserLocation ? selectedLocationAddress.formattedAddress : "",
                latitude: hasUserLocation && selectedLocationAddress.latitude ? selectedLocationAddress.latitude : "",
                longitude: hasUserLocation && selectedLocationAddress.longitude ? selectedLocationAddress.longitude : "",
                client_address: hasUserLocation ? (userData?.address || "") : "",

                // Country ID
                ...(listingCountry && listingCountry !== "all" ? { country_id: listingCountry.id } : {}),

                // Draft Flag
                is_draft: isDraft,

                // Floor Details
                plans: plans,

                // Media Details
                image: mediaFormData.titleImage,
                gallery_images: mediaFormData.galleryImages,
                documents: mediaFormData.documents,
                video_link: mediaFormData.videoLink || "",
                ...(mediaFormData.videoLink || mediaFormData.customVideo
                    ? { video_type: resolvedSubmitVideoType }
                    : {}),
                custom_video: mediaFormData.customVideo,

                // SEO Details
                meta_title: seoFormData.metaTitle,
                meta_description: seoFormData.metaDescription,
                meta_keywords: seoFormData.metaKeywords,
                meta_image: seoFormData.ogImage,
<<<<<<< HEAD
                is_draft: isDraft,
                // Location Details
                city: selectedLocationAddress.city,
                state: selectedLocationAddress.state,
                country: selectedLocationAddress.country,
                ...(listingCountry && listingCountry !== "all" ? { country_id: listingCountry.id } : {}),
                location: selectedLocationAddress.formattedAddress,
                latitude: selectedLocationAddress.latitude,
                longitude: selectedLocationAddress.longitude,

                // Floor Details
                plans: plans,

                // Media Details
                image: mediaFormData.titleImage, // Main title image
                gallery_images: mediaFormData.galleryImages,
                documents: mediaFormData.documents,
                video_link: mediaFormData.videoLink,
                ...(mediaFormData.videoLink || mediaFormData.customVideo
                    ? { video_type: mediaFormData.videoType }
                    : {}),
                custom_video: mediaFormData.customVideo,
=======
>>>>>>> stage/pre-merge-working-tree

                // Translations
                translations: formattedTranslations,

                // Package
                ...(packageId ? { package_id: packageId } : {})
            };

            const response = await postProjectApi(data);

            if (!response?.error) {
                if (isDraft) {
                    toast.success(t("projectSavedAsDraft"));
                    router.push(isUserRoute ? `/user/listings?tab=projects&lang=${lang}` : `/agent/projects?lang=${lang}`);
                    return true;
                }
                if (showSwal) {
                    await Swal.fire({
                        imageUrl: successMark.src,
                        imageWidth: 160,
                        imageHeight: 160,
                        title: t("projectSubmittedSuccess"),
                        text: !websettings?.auto_approve
                            ? websettings?.text_project_submission || t("projectSubmittedForApproval")
                            : "",
                        allowOutsideClick: false,
                        showCancelButton: false,
                        customClass: {
                            confirmButton: "Swal-confirm-buttons",
                            cancelButton: "Swal-cancel-buttons",
                        },
                        confirmButtonText: t("viewProjects"),
                    });
                    router.push(isUserRoute ? `/user/listings?tab=projects&lang=${lang}` : `/agent/projects?lang=${lang}`);
                } else {
                    toast.success(response.message || t("projectAddedSuccessfully"));
                }
                return true;
            } else {
                toast.error(t(response?.message) || t("somethingWentWrong"));
                return false;
            }
        } catch (error) {
            console.error("Error posting project:", error);
            toast.error(t(error?.message) || t("somethingWentWrong"));
            return false;
        } finally {
            setShowLoader(false);
            setActiveAction(null);
        }
    };

    // Steps configuration for left sidebar
    const steps = [
        {
            id: "categories",
            number: 1,
            title: t("categories"),
            subtitle: t("propertyType"),
            headerTitle: t("chooseProjectCategory"),
            headerSubtitle: t("chooseProjectCategoryDesc"),
        },
        {
            id: "projectDetails",
            number: 2,
            title: t("projectDetails"),
            subtitle: t("basicInformation"),
            headerTitle: t("projectDetails"),
            headerSubtitle: t("projectDetailsDesc"),
        },
        {
            id: "imagesVideo",
            number: 3,
            title: t("imagesVideo"),
            subtitle: t("photoAndMedia"),
            headerTitle: t("imagesVideo"),
            headerSubtitle: t("imagesVideoHeaderDesc"),
        },
        {
            id: "location",
            number: 4,
            title: t("location"),
            subtitle: t("addressAndMap"),
            headerTitle: t("location"),
            headerSubtitle: t("locationHeaderDesc"),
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
    ];

    const tabOrder = ["categories", "projectDetails", "imagesVideo", "location", "floorDetails", "seoSettings"];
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

    return (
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
                        {t("addProject")}
                    </h1>
                    <p className="text-xs sm:text-sm font-medium leadColor leading-relaxed sm:leading-normal">
                        {t("addProjectSubtitle")}
                    </p>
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
                                className={`shrink-0 lg:w-full text-left p-2.5 sm:p-3.5 lg:p-3 xl:p-4 rounded-xl lg:rounded-2xl flex items-center gap-2.5 sm:gap-3.5 lg:gap-3 xl:gap-4 transition-all duration-200 cursor-pointer min-w-max lg:min-w-0 ${isActive
                                        ? "primaryBgLight12"
                                        : "bg-transparent hover:bg-neutral-50/60"
                                    }`}
                            >
                                <div
                                    className={`w-9 h-9 sm:w-11 sm:h-11 lg:w-12 lg:h-12 rounded-full border-2 newBorderColor flex items-center justify-center shrink-0 transition-colors ${isCompleted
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
                                        className={`text-xs sm:text-sm lg:text-base font-bold leading-tight whitespace-nowrap lg:truncate ${isActive ? "primaryColor" : "brandColor"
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
                                    {t("step")} {currentStepInfo.number} {t("of")} 6
                                </span>
                            </div>
                        </div>

                        {/* Step Body Content */}
                        <div className="p-3 sm:p-4 w-full flex-1 bg-white flex flex-col justify-start items-start gap-3 sm:gap-4">
                            {activeTab === "categories" ? (
                                <div className="w-full bg-white rounded-2xl border newBorderColor flex flex-col justify-start items-start overflow-hidden">
                                    {/* Inner Header */}
                                    <div className="w-full p-3 sm:p-4 border-b newBorderColor flex items-center gap-3 sm:gap-4">
                                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl primaryBgLight12 flex items-center justify-center shrink-0">
                                            <HiOutlineSquares2X2 className="w-5 h-5 sm:w-6 sm:h-6 primaryColor" />
                                        </div>
                                        <div className="flex-1 flex flex-col justify-start items-start gap-1">
                                            <h3 className="brandColor text-lg sm:text-xl font-bold leading-tight sm:leading-6">
                                                {t("projectCategory")}
                                            </h3>
                                            <p className="leadColor text-sm sm:text-base font-medium leading-5 sm:leading-6">
                                                {t("projectCategoryDesc")}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Categories Grid Container */}
                                    <div className="w-full p-3 sm:p-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-4">
                                        {isCategoriesLoading ? (
                                            <PropertyCategoryCardSkeleton count={10} />
                                        ) : (
                                            categories.map((category) => {
                                                const isSelected = selectedCategory && selectedCategory.id === category.id;
                                                return (
                                                    <button
                                                        key={category.id}
                                                        type="button"
                                                        onClick={() => handleSelectCategory(category)}
                                                        className={`h-16 w-full p-2 rounded-lg border transition-all duration-150 inline-flex items-center gap-3 sm:gap-4 text-left overflow-hidden cursor-pointer ${isSelected
                                                                ? "primaryBg primaryBorderColor text-white"
                                                                : "bg-white newBorderColor hover:border-neutral-300 hover:bg-neutral-50/50 leadColor"
                                                            }`}
                                                    >
                                                        <div className="w-12 h-12 rounded-lg bg-stone-100 flex items-center justify-center shrink-0">
                                                            <div className="w-6 h-6 flex items-center justify-center">
                                                                <ImageWithPlaceholder
                                                                    src={category.image}
                                                                    alt={category.translated_name || category.category}
                                                                    className="w-6 h-6 object-contain"
                                                                />
                                                            </div>
                                                        </div>
                                                        <div className="flex flex-col justify-center items-start overflow-hidden min-w-0 flex-1">
                                                            <span
                                                                className={`font-semibold text-sm sm:text-base truncate w-full ${isSelected ? "text-white" : "leadColor"
                                                                    }`}
                                                            >
                                                                {category.translated_name || category.category}
                                                            </span>
                                                        </div>
                                                    </button>
                                                );
                                            })
                                        )}
                                    </div>

                                    {/* Fetch More Skeleton */}
                                    {isFetchingMore && (
                                        <div className="w-full px-4 pb-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
                                            <PropertyCategoryCardSkeleton count={5} />
                                        </div>
                                    )}

                                    {/* Load More Button */}
                                    {!isCategoriesLoading && hasMoreCategories && (
                                        <div className="w-full flex justify-center pb-4">
                                            <button
                                                type="button"
                                                onClick={handleLoadMoreCategories}
                                                className="border newBorderColor hover:border-neutral-400 text-neutral-700 font-medium px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm disabled:opacity-70 transition-colors"
                                                disabled={isFetchingMore}
                                            >
                                                {isFetchingMore ? t("loading") : t("loadMore")}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="w-full">
                                    {activeTab === "projectDetails" && (
                                        <ProjectDetailsTab
                                            selectedCategory={selectedCategory}
                                            handleRemoveCategory={handleRemoveCategory}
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
                                            handleRemoveGalleryImages={handleRemoveGalleryImages}
                                            handleRemoveDocuments={handleRemoveDocuments}
                                            isCustomVideoUpload={isCustomVideoUpload}
                                            hideFooter={true}
                                        />
                                    )}

                                    {activeTab === "location" && (
                                        <LocationComponent
                                            selectedLocationAddress={selectedLocationAddress}
                                            setSelectedLocationAddress={setSelectedLocationAddress}
                                            handleLocationSelect={handleLocationSelect}
                                            handleCheckRequiredFields={handleCheckRequiredFields}
                                            isProperty={false}
                                            listingCountry={listingCountry}
                                            hideFooter={true}
                                        />
                                    )}

                                    {activeTab === "floorDetails" && (
                                        <FloorDetails
                                            floorFormData={floorFormData}
                                            setFloorFormData={setFloorFormData}
                                            handleCheckRequiredFields={handleCheckRequiredFields}
                                            hideFooter={true}
                                        />
                                    )}

                                    {activeTab === "seoSettings" && (
                                        <SEODetailsTab
                                            showLoader={showLoader || isCheckingPackage}
                                            handleSubmit={() => handleCheckRequiredFields("seoSettings", "submit")}
                                            handleSaveAsDraft={() => handlePostProject(null, { showSwal: false, isDraft: true })}
                                            handleTabChange={handleTabChange}
                                            seoFormData={seoFormData}
                                            handleFillSeoFormData={handleFillSeoFormData}
                                            isProperty={false}
                                            isEditing={false}
                                            handleGenerateAIMetaData={handleGenerateAIMetaData}
                                            isMetaDataGenerating={isMetaDataGenerating}
                                            hideFooter={true}
                                        />
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Bottom Step Action Bar */}
                    <div className="w-full p-4 border-t newBorderColor flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 bg-white mt-auto">
                        <div className="w-full sm:w-auto">
                            {currentStepIndex > 0 ? (
                                <button
                                    type="button"
                                    onClick={handlePrevStep}
                                    disabled={showLoader || isCheckingPackage}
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
                                onClick={() => handlePostProject(null, { showSwal: false, isDraft: true })}
                                disabled={showLoader || isCheckingPackage}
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
                                disabled={showLoader || isCheckingPackage}
                                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 brandBg rounded-lg text-white text-sm sm:text-base font-medium leading-5 sm:leading-6 flex justify-center items-center gap-1.5 hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
                            >
                                {isCheckingPackage || (showLoader && activeAction === "submit") ? (
                                    <div className="flex items-center gap-2">
                                        <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <span>{t("processing")}</span>
                                    </div>
                                ) : activeTab === "seoSettings" ? (
                                    <span>{t("submitProject")}</span>
                                ) : (
                                    <>
                                        <span>{t("continue")}</span>
                                        <FiArrowRight className="w-4 h-4 text-white rtl:rotate-180" />
                                    </>
                                )}
                            </button>
                        </div>
<<<<<<< HEAD
                    )}
                </>
            ) : (
                <>
                    {activeTab === "projectDetails" && (
                        <div className="flex flex-col gap-6 md:gap-14">
                            <ProjectDetailsTab
                                selectedCategory={selectedCategory}
                                handleRemoveCategory={handleRemoveCategory}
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
                                listingCountry={listingCountry}
                                setListingCountry={setListingCountry}
                            />
                        </div>
                    )}
=======
                    </div>
                </div>
            </div>
>>>>>>> stage/pre-merge-working-tree

            {/* Modals & Dialogs */}
            <PayAsYouGoModal
                isOpen={showPayAsYouGoModal}
                onClose={handlePaymentSelectionClose}
                payAsYouGoData={payAsYouGoData}
                isProcessing={isPayAsYouGoProcessing}
                onContinuePayment={async () => {
                    if (isPayAsYouGoProcessing) return;
                    setIsPayAsYouGoProcessing(true);
                    setShowPayAsYouGoModal(false);
                    setShowPaymentSelection(true);
                    setIsPayAsYouGoProcessing(false);
                }}
                onViewMorePlans={async () => {
                    if (isPayAsYouGoProcessing) return;
                    setIsPayAsYouGoProcessing(true);
                    handleViewMorePlansClick();
                    setIsPayAsYouGoProcessing(false);
                }}
                isProject={true}
            />

            <Dialog open={showViewPlansConfirmDialog} onOpenChange={handleViewPlansDialogChange}>
                <DialogContent className="max-w-md rounded-2xl p-0 gap-0 border-none overflow-hidden [&>button]:hidden">
                    <DialogDescription className="sr-only">
                        {t("viewPlansBeforeLeavingProjectDescription")}
                    </DialogDescription>

                    <div className="bg-white p-4 md:p-6">
                        <DialogHeader className="flex flex-row items-center justify-between gap-4 text-left">
                            <DialogTitle className="text-base md:text-xl font-semibold text-gray-900">
                                {t("viewPlansBeforeLeavingProjectTitle")}
                            </DialogTitle>
                            <DialogClose asChild>
                                <button
                                    type="button"
                                    aria-label={t("close")}
                                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl primaryBackgroundBg leadColor transition hover:opacity-90"
                                >
                                    <AiOutlineClose className="h-5 w-5" />
                                </button>
                            </DialogClose>
                        </DialogHeader>

                        <p className="mt-4 text-sm md:text-base text-gray-600">
                            {t("viewPlansBeforeLeavingProjectDescription")}
                        </p>

                        <DialogFooter className="mt-8 flex flex-col sm:flex-row gap-3 sm:justify-end">
                            <button
                                type="button"
                                onClick={handleViewMorePlansWithoutDraft}
                                className="rounded-xl border border-gray-300 px-3 py-2 md:px-5 md:py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                            >
                                {t("viewPlansWithoutDraft")}
                            </button>
                            <button
                                type="button"
                                onClick={handleViewMorePlansWithDraft}
                                disabled={isDraftBeforeViewPlansProcessing}
                                className="rounded-xl primaryBg px-3 py-2 md:px-5 md:py-3 text-sm font-semibold text-white transition hover:brandBg disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {isDraftBeforeViewPlansProcessing ? t("processing") : t("saveDraftAndViewPlans")}
                            </button>
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Payment Selection Modal */}
            <PaymentSelectionModalWrapper
                payAsYouGoData={payAsYouGoData}
                paymentSettingsData={paymentSettingsData}
                showPaymentSelection={showPaymentSelection}
                setShowPaymentSelection={setShowPaymentSelection}
                paymentLoading={paymentLoading}
                setPaymentLoading={setPaymentLoading}
                router={router}
                websettings={websettings}
                onPaymentSelectionClose={handlePaymentSelectionClose}
                onPaymentSuccess={handlePendingPayAsYouGoSubmission}
                onPaymentFailed={() => router?.push(isUserRoute ? `/user/listings?tab=projects&lang=${lang}` : `/agent/projects?lang=${lang}`)}
            />
        </div>
    );
};

export default AddProject;