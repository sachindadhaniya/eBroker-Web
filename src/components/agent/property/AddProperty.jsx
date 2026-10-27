"use client";
import { useState, useEffect } from 'react';
import { useTranslation } from '@/components/context/TranslationContext';
import { PropertyCategoryCardSkeleton } from '@/components/skeletons';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { generateAIPropertyDescriptionApi, generateAIPropertyMetaDataApi, getCategoriesApi, getFacilitiesApi, postPropertyApi, getPackagesApi, getPaymentSettingsApi } from '@/api/apiRoutes';
import ImageWithPlaceholder from '@/components/image-with-placeholder/ImageWithPlaceholder';
import toast from 'react-hot-toast';
import { generateSlug, isGeminiAiEnabled } from '@/utils/helperFunction';
import { getListingRequiredLanguage } from '@/utils/listingCountryHelpers';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import FacilitiesComponent from '@/components/reusable-components/add-property/FacilitiesComponent';
import OutdoorFacilitiesComponent from '@/components/reusable-components/add-property/OutdoorFacilitiesComponent';
import LocationComponent from '@/components/reusable-components/add-property/LocationComponent';
import ImagesVideoTab from '@/components/reusable-components/add-property/ImagesVideoTab';
import SEODetailsTab from '@/components/reusable-components/add-property/SEODetailsTab';
import PropertyDetailsTab from '@/components/reusable-components/add-property/PropertyDetailsTab';
import React from 'react';
import Swal from 'sweetalert2';
import successMark from '@/assets/SuccessTick.gif';
import { checkPackageAvailable } from '@/utils/checkPackages/checkPackage';
import { PackageTypes } from '@/utils/checkPackages/packageTypes';
import PayAsYouGoModal from '@/components/modal/PayAsYouGoModal';
import PaymentSelectionModalWrapper from '@/components/modal/PaymentSelectionModalWrapper';
import { AiOutlineClose } from 'react-icons/ai';
import { FiArrowLeft, FiArrowRight, FiCheck, FiSave } from 'react-icons/fi';
import { HiOutlineSquares2X2 } from 'react-icons/hi2';

const AddProperty = () => {
    const router = useRouter();
    const { lang } = router?.query;
    const websettings = useSelector(state => state.WebSetting?.data);
    const userData = useSelector(state => state.User?.data);
    const languages = useSelector(state => state.LanguageSettings?.languages) || [];
    const activeLanguage = useSelector(state => state.LanguageSettings?.active_language);
    const activeCountry = useSelector(state => state.CountrySettings?.active_country);
    const countries = useSelector(state => state.CountrySettings?.countries) || [];
    const t = useTranslation();
    const [activeTab, setActiveTab] = useState("categories");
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
    const [facilities, setFacilities] = useState([]);
    const [showLoader, setShowLoader] = useState(false);
    // Which footer action is in flight — drives which button shows its own spinner
    // (Back/Save as draft/Continue all still disable together while any action runs).
    const [activeAction, setActiveAction] = useState(null); // 'draft' | 'submit' | null
    const [isDescriptionGenerating, setIsDescriptionGenerating] = useState(false);
    const [isMetaDataGenerating, setIsMetaDataGenerating] = useState(false);
    const currentLocation = useSelector((state) => state.location);
    const defaultLanguage = useSelector(state => state.LanguageSettings?.default_language)
    const activeCountry = useSelector(state => state.CountrySettings?.active_country);
    const countries = useSelector(state => state.CountrySettings?.countries) || [];

    const isCustomVideoUpload = websettings?.show_direct_video_upload === "1";

    // Find the active language object from the languages array
    const activeLanguageObj = React.useMemo(() => {
        if (!activeLanguage || !languages.length) return null;
        return languages.find(lang => lang.code === activeLanguage) || null;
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
    // (e.g. via the header country switcher) while this tab is open.
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
    }, [activeLanguageObj, activeLanguage]);

    const isUserRoute = router?.asPath?.includes("/user/");


    // Tab components
    const tabItems = [
        { id: "categories", label: t("categories") },
        { id: "propertyDetails", label: t("propertyDetails") },
        { id: "imagesVideo", label: t("imagesVideo") },
        { id: "facilities", label: t("facilities") },
        { id: "outdoorFacilities", label: t("outdoorFacilities") },
        { id: "location", label: t("location") },
        { id: "seoSettings", label: t("seoSettings") },
    ];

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

    // SEO Settings Form State
    const [seoFormData, setSeoFormData] = useState({
        metaTitle: "",
        metaKeywords: "",
        metaDescription: "",
        ogImage: null
    });

    // Combined Media Form State
    const [mediaFormData, setMediaFormData] = useState({
        titleImages: [],
        documents: [],
        images3D: [],
        galleryImages: [],
        videoLink: '',
        videoType: 'youtubeLink',
        customVideo: null
    });

    // Location Form State - starts empty until user manually selects/fills location
    const [selectedLocationAddress, setSelectedLocationAddress] = useState({
        city: "",
        state: "",
        country: "",
        formattedAddress: "",
        latitude: "",
        longitude: ""
    });

    // Re-focus the location map when the "list in" country picker changes:
    // a named country centers on its own lat/lng, "All" falls back to the
    // user's current location, else the website's default lat/lng. The
    // previously picked city/state/address belonged to the old country, so
    // they're cleared rather than left stale under the new one.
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

    // Handle removing any type of media
    const handleRemoveMedia = (type, index, id = null) => {
        setMediaFormData(prev => {
            const updatedMedia = [...prev[type]];
            updatedMedia.splice(index, 1);
            return {
                ...prev,
                [type]: updatedMedia
            };
        });
    };

    // For backward compatibility with editing mode
    const handleRemoveGalleryImages = (index, id) => {
        // If the ID exists, you might want to track it for backend deletion
        // For now, just use the generic removal function
        handleRemoveMedia('galleryImages', index);
    };

    const handleRemoveDocuments = (index, id) => {
        // If the ID exists, you might want to track it for backend deletion
        // For now, just use the generic removal function
        handleRemoveMedia('documents', index);
    };

    // Handle multilingual data changes
    const handleMultiLangChange = (language, field, value) => {
        setTranslations(prev => {
            // Find if we already have a translation for this language
            const existingIndex = prev.findIndex(item =>
                item.language_id === language.id ||
                item.language_id === language
            );

            // Create a new array to avoid mutating the previous state
            const newTranslations = [...prev];

            if (existingIndex !== -1) {
                // Update existing translation
                newTranslations[existingIndex] = {
                    ...newTranslations[existingIndex],
                    [field]: value
                };
            } else {
                // Add new translation
                newTranslations.push({
                    language_id: language.id || language,
                    [field]: value
                });
            }

            return newTranslations;
        });
    };

    // Update property form field handler
    const handleUpdatePropertyForm = (e, customName, customValue) => {
        // For radio inputs and custom events where e.target might not have name/value
        if (customName && customValue !== undefined) {
            setPropertyFormData(prev => ({
                ...prev,
                [customName]: customValue
            }));
            return;
        }

        // For select inputs (from PropertyRentDuration) 
        if (typeof e === 'string' && customName) {
            setPropertyFormData(prev => ({
                ...prev,
                [customName]: e
            }));
            return;
        }

        // For standard form events (input, textarea)
        if (e && e.target) {
            const { name, value, type, checked } = e.target;

            // Handle title input for English language
            if (name === "title") {
                setPropertyFormData(prev => ({
                    ...prev,
                    propertyTitle: value,
                    propertySlug: generateSlug(value)
                }));
                return;
            }

            // Handle description input for English language
            if (name === "description") {
                setPropertyFormData(prev => ({
                    ...prev,
                    propertyDescription: value
                }));
                return;
            }

            if (name === "propertyTitle") {
                setPropertyFormData(prev => ({
                    ...prev,
                    [name]: value,
                    propertySlug: generateSlug(value)
                }));
                return;
            }

            // Handle checkbox/switch inputs
            if (type === 'checkbox') {
                setPropertyFormData(prev => ({
                    ...prev,
                    [name]: checked
                }));
                return;
            }

            // Handle regular inputs
            setPropertyFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleFillSeoFormData = (e, customName, customValue) => {
        // If we have direct customName and customValue (from TagInput)
        if (customName && customValue !== undefined) {
            setSeoFormData(prev => ({
                ...prev,
                [customName]: customValue
            }));
            return;
        }

        // For standard form events (input, textarea)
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

            case "propertyDetails":
                if (!listingCountry || listingCountry === "all" || !listingCountry?.id) {
                    toast.error(t("pleaseSelectCountry") || t("countryIsRequired") || "Please select a country");
                    missingFields = true;
                    break;
                }

                if (!propertyFormData.propertyTitle) {
                    toast.error(t("propertyTitleRequired"));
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

                if (!propertyFormData.propertyDescription) {
                    toast.error(t("propertyDescriptionRequired"));
                    missingFields = true;
                    break;
                }

                if (propertyFormData.propertyType === "Rent" && !propertyFormData.rentDuration) {
                    toast.error(t("rentDurationRequired"));
                    missingFields = true;
                    break;
                }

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
                break;

            case "imagesVideo":
                if (mediaFormData.titleImages.length === 0) {
                    toast.error(t("titleImageRequired"));
                    missingFields = true;
                    break;
                }


                break;
            case "seoSettings":
                // If we're on the seoSettings tab and no errors were found, and no nextTab is specified,
                // check package availability before submitting
                if (!missingFields && nextTab === null) {
                    handleSubmitWithPackageCheck();
                    return;
                }
        }

        if (!missingFields && nextTab) {
            setActiveTab(nextTab);
        }
    };

    const handleFetchCategories = async (currentOffset = 0, isInitial = false) => {
        if (isInitial) {
            setIsCategoriesLoading(true);
            setOffset(0); // Reset offset when initializing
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

    const handleFetchFacilities = async () => {
        try {
            const res = await getFacilitiesApi();
            setFacilities(res.data);
        } catch (error) {
            console.error("Failed to fetch facilities:", error);
        }
    };

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        handleFetchCategories(0, true);
        handleFetchFacilities();
    }, [activeLanguage]);

    // Fetch payment settings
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

    const handleLoadMoreCategories = async () => {
        const newOffset = offset + limit;
        setOffset(newOffset);
        await handleFetchCategories(newOffset, false);
    };

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [activeTab]);

    const handleTabChange = (value) => {
        const tabOrder = ["categories", "propertyDetails", "imagesVideo", "facilities", "outdoorFacilities", "location", "seoSettings"];
        const currentIndex = tabOrder.indexOf(activeTab);
        const targetIndex = tabOrder.indexOf(value);

        // If navigating backwards or to the same tab, allow without validation
        if (targetIndex <= currentIndex) {
            setActiveTab(value);
            setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
            return;
        }

        // Only validate when moving forward
        handleCheckRequiredFields(activeTab, value);
        // Reset language selection to default/active language when switching tabs
        setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
    };

    // Select Category
    const handleSelectCategory = (category) => {
        setSelectedCategory(category);
        setActiveTab("propertyDetails");
    };
    const handleRemoveCategory = () => {
        setSelectedCategory("");
        setActiveTab("categories");
    };

    //  Outdoor Facilities Distance Change
    const handleDistanceChange = (facilityId, value) => {
        // Ensure that the input value is a positive number
        const parsedValue = parseFloat(value);
        const newValue = isNaN(parsedValue) || parsedValue < 0 ? 0 : parsedValue;

        setFacilityDistances(prev => ({
            ...prev,
            [facilityId]: newValue
        }));
    };

    const handleLocationSelect = (address) => {
        // Update the form field with the selected address from the Map component
        setSelectedLocationAddress(prev => ({
            ...prev,
            city: address.city || prev.city,
            state: address.state || prev.state,
            country: address.country || prev.country,
            formattedAddress: address.formattedAddress || prev.formattedAddress,
            latitude: address?.latitude || address?.lat || prev.latitude,
            longitude: address?.longitude || address?.lng || prev.longitude
        }));
    };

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
            const isAvailable = await checkPackageAvailable(PackageTypes.PROPERTY_LIST);
            if (!isAvailable) {
                // Fetch packages to get pay_as_you_go data
                let payAsYouGoList = [];
                let propertyPayAsYouGo = [];
                try {
                    const packagesRes = await getPackagesApi();
                    payAsYouGoList = packagesRes?.pay_as_you_go || [];
                    propertyPayAsYouGo = payAsYouGoList.find(
                        (item) => item.type === "property" && item.status === 1
                    );
                    setPayAsYouGoData(propertyPayAsYouGo || []);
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
            handlePostProperty();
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

        const submitted = await handlePostProperty(null, { showSwal: true, isDraft: false });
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
            const submitted = await handlePostProperty(null, { showSwal: false, isDraft: true });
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

    // Handle post property submission
    const handlePostProperty = async (e, options = {}) => {
        // If called from a button click, prevent default form submission
        if (e) e.preventDefault();
        const { showSwal = true, isDraft = false } = options;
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
                if (!propertyFormData.propertyTitle?.trim()) {
                    toast.error(t("propertyTitleRequired"));
                    setShowLoader(false);
                    setActiveAction(null);
                    return false;
                }
            }

            // Format translations for API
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
                userid: userData?.id,
                title: propertyFormData.propertyTitle,
                description: propertyFormData.propertyDescription,
                city: hasUserLocation ? selectedLocationAddress.city : "",
                state: hasUserLocation ? selectedLocationAddress.state : "",
                country: hasUserLocation ? selectedLocationAddress.country : "",
                latitude: hasUserLocation && selectedLocationAddress.latitude ? selectedLocationAddress.latitude : "",
                longitude: hasUserLocation && selectedLocationAddress.longitude ? selectedLocationAddress.longitude : "",
                address: hasUserLocation ? selectedLocationAddress.formattedAddress : "",
                price: propertyFormData.propertyPrice,
                currency_id: propertyFormData.currency_id,
                ...(listingCountry && listingCountry !== "all" ? { country_id: listingCountry.id } : {}),
<<<<<<< HEAD
                category_id: selectedCategory.id,
=======
                category_id: selectedCategory?.id,
>>>>>>> stage/pre-merge-working-tree
                property_type: propertyFormData.propertyType?.toLowerCase() === "sell" ? "0" : "1", // 0 for Sell, 1 for Rent
                video_link: mediaFormData.videoLink || "",
                custom_video: mediaFormData.customVideo || "",
                ...(mediaFormData.videoLink || mediaFormData.customVideo
                    ? { video_type: resolvedSubmitVideoType }
                    : {}),
                parameters: parameterFormData,
                facilities: facilityDistances,
                title_image: mediaFormData.titleImages[0],
                three_d_image: mediaFormData.images3D[0],
                gallery_images: mediaFormData.galleryImages,
                meta_title: seoFormData.metaTitle,
                meta_description: seoFormData.metaDescription,
                meta_keywords: seoFormData.metaKeywords,
                meta_image: seoFormData.ogImage,
                is_draft: isDraft,
                rentduration: propertyFormData.rentDuration,
                is_premium: propertyFormData.isPremiumProperty,
                client_address: hasUserLocation ? (userData?.address || "") : "",
                slug_id: propertyFormData.propertySlug,
                documents: mediaFormData.documents,
                translations: formattedTranslations
            };
            // Call the API with FormData
            const response = await postPropertyApi(data);

            if (response && !response.error) {
                if (isDraft) {
                    toast.success(t("propertySavedAsDraft"));
                    router.push(isUserRoute ? `/user/listings?tab=properties&lang=${lang}` : `/agent/properties?lang=${lang}`);
                    return true;
                }
                if (showSwal) {
                    await Swal.fire({
                        imageUrl: successMark.src,
                        imageWidth: 160,
                        imageHeight: 160,
                        title: t("propertySubmittedSuccess"),
                        text: !websettings?.auto_approve
                            ? t("propertySubmittedForApproval")
                            : "",
                        allowOutsideClick: false,
                        showCancelButton: false,
                        customClass: {
                            confirmButton: "Swal-confirm-buttons",
                            cancelButton: "Swal-cancel-buttons",
                        },
                        confirmButtonText: t("viewProperties"),
                    });
                    router.push(`${isUserRoute ? `/user/listings?tab=properties&lang=${lang}` : `/agent/properties?lang=${lang}`}`);
                }
                return true;
            } else {
                toast.error(t(response?.message) || t("failedToAddProperty"));
                return false;
            }

        } catch (error) {
            toast.error(t(error?.message) || t("somethingWentWrong"));
            console.error("Error adding property:", error);
            return false;
        } finally {
            setShowLoader(false);
            setActiveAction(null);
        }
    };


    // Handler to generate AI description
    const handleGenerateAIDescription = async () => {
        if (!isGeminiAiEnabled(websettings)) return;
        try {
            setIsDescriptionGenerating(true);
            const response = await generateAIPropertyDescriptionApi({
                entity_type: "property",
                title: translations.find(tr => tr.language_id === selectedLanguage?.id)?.title || propertyFormData.propertyTitle || "",
                category_id: selectedCategory?.id,
                language_id: selectedLanguage?.id,
                property_type: propertyFormData.propertyType?.toLowerCase(),
                city: selectedLocationAddress.city,
                state: selectedLocationAddress.state,
                country: selectedLocationAddress.country
            })
            if (selectedLanguage?.code === defaultLanguage) {
                setPropertyFormData((prev) => ({
                    ...prev,
                    propertyDescription: response?.data?.description || "",
                }));
            } else {
                handleMultiLangChange(selectedLanguage, "description", response?.data?.description || "");
            }
        } catch (error) {
            toast.error(error?.message)
            console.error("Failed to generate AI description:", error);
        } finally {
            setIsDescriptionGenerating(false);
        }
    }

    // Handler to generate AI meta data
    const handleGenerateAIMetaData = async () => {
        if (!isGeminiAiEnabled(websettings)) return;
        try {
            setIsMetaDataGenerating(true);
            const response = await generateAIPropertyMetaDataApi({
                entity_type: "property",
                title: propertyFormData.propertyTitle || "",
                category_id: selectedCategory?.id,
                language_id: selectedLanguage?.id,
                property_type: propertyFormData.propertyType?.toLowerCase(),
                city: selectedLocationAddress.city,
                state: selectedLocationAddress.state,
                country: selectedLocationAddress.country
            })
            const data = response?.data;
            setSeoFormData((prev) => ({
                ...prev,
                metaTitle: data?.meta_title || "",
                metaKeywords: data?.meta_keywords || "",
                metaDescription: data?.meta_description || "",
            }));
        } catch (error) {
            toast.error(error?.message)
            console.error("Failed to generate AI meta data:", error);
        } finally {
            setIsMetaDataGenerating(false);
        }
    }

    const handlePaymentSelectionClose = () => {
        setShowPaymentSelection(false);
        setShowPayAsYouGoModal(false);
    };

    const steps = [
        {
            id: "categories",
            number: 1,
            title: t("categories"),
            subtitle: t("propertyType"),
            headerTitle: t("chooseCategory"),
            headerSubtitle: t("chooseCategoryDesc"),
        },
        {
            id: "propertyDetails",
            number: 2,
            title: t("propertyDetails"),
            subtitle: t("basicAndPrice"),
            headerTitle: t("propertyDetails"),
            headerSubtitle: t("propertyDetailsDesc"),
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
            id: "facilities",
            number: 4,
            title: t("facilities"),
            subtitle: t("roomsAndArea"),
            headerTitle: t("facilities"),
            headerSubtitle: t("facilitiesHeaderDesc"),
        },
        {
            id: "outdoorFacilities",
            number: 5,
            title: t("outdoorFacilities"),
            subtitle: t("nearbyPlaces"),
            headerTitle: t("outdoorFacilities"),
            headerSubtitle: t("outdoorFacilitiesHeaderDesc"),
        },
        {
            id: "location",
            number: 6,
            title: t("location"),
            subtitle: t("addressAndMap"),
            headerTitle: t("location"),
            headerSubtitle: t("locationHeaderDesc"),
        },
        {
            id: "seoSettings",
            number: 7,
            title: t("seoSettings"),
            subtitle: t("searchAndSharing"),
            headerTitle: t("seoSettings"),
            headerSubtitle: t("seoSettingsHeaderDesc"),
        },
    ];

    const tabOrder = ["categories", "propertyDetails", "imagesVideo", "facilities", "outdoorFacilities", "location", "seoSettings"];
    const currentStepIndex = Math.max(0, tabOrder.indexOf(activeTab));
    const currentStepInfo = steps[currentStepIndex] || steps[0];

    const handleNextStep = () => {
        if (currentStepIndex < tabOrder.length - 1) {
            const nextTab = tabOrder[currentStepIndex + 1];
            handleCheckRequiredFields(activeTab, nextTab);
        } else {
            handleCheckRequiredFields("seoSettings", null);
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
                        {t("addProperty")}
                    </h1>
                    <p className="text-xs sm:text-sm font-medium leadColor leading-relaxed sm:leading-normal">
                        {t("addPropertySubtitle")}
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
                                    {t("step")} {currentStepInfo.number} {t("of")} 7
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
                                                {t("propertyCategory")}
                                            </h3>
                                            <p className="leadColor text-sm sm:text-base font-medium leading-5 sm:leading-6">
                                                {t("propertyCategoryDesc")}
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
                                </div>
                            ) : null}

                            {/* Reusable Tab Components for each step */}
                            {activeTab === "propertyDetails" && (
                                <PropertyDetailsTab
                                    selectedCategory={selectedCategory}
                                    handleRemoveCategory={handleRemoveCategory}
                                    handleUpdatePropertyForm={handleUpdatePropertyForm}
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
                                    listingCountry={listingCountry}
<<<<<<< HEAD
                                    setListingCountry={setListingCountry}
=======
                                    setListingCountry={handleListingCountryChange}
                                    hideFooter={true}
>>>>>>> stage/pre-merge-working-tree
                                />
                            )}

                            {activeTab === "imagesVideo" && (
                                <ImagesVideoTab
                                    showLoader={showLoader}
                                    handleCheckRequiredFields={handleCheckRequiredFields}
                                    mediaFormData={mediaFormData}
                                    setMediaFormData={setMediaFormData}
                                    isProperty={true}
                                    handleRemoveGalleryImages={handleRemoveGalleryImages}
                                    handleRemoveDocuments={handleRemoveDocuments}
                                    handleTabChange={handleTabChange}
                                    isCustomVideoUpload={isCustomVideoUpload}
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
                                    hideFooter={true}
                                />
                            )}

                            {activeTab === "outdoorFacilities" && (
                                <OutdoorFacilitiesComponent
                                    facilities={facilities}
                                    facilityDistances={facilityDistances}
                                    handleDistanceChange={handleDistanceChange}
                                    handleCheckRequiredFields={handleCheckRequiredFields}
                                    handleTabChange={handleTabChange}
                                    hideFooter={true}
                                />
                            )}

                            {activeTab === "location" && (
                                <LocationComponent
                                    selectedLocationAddress={selectedLocationAddress}
                                    setSelectedLocationAddress={setSelectedLocationAddress}
                                    handleLocationSelect={handleLocationSelect}
                                    handleCheckRequiredFields={handleCheckRequiredFields}
                                    listingCountry={listingCountry}
                                    hideFooter={true}
                                />
                            )}

                            {activeTab === "seoSettings" && (
                                <SEODetailsTab
                                    showLoader={showLoader}
                                    handleSubmit={() => handlePostProperty()}
                                    handleTabChange={handleTabChange}
                                    seoFormData={seoFormData}
                                    handleFillSeoFormData={handleFillSeoFormData}
                                    handleGenerateAIMetaData={handleGenerateAIMetaData}
                                    isMetaDataGenerating={isMetaDataGenerating}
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
                                onClick={() => handlePostProperty(null, { showSwal: false, isDraft: true })}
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
                                    <span>{t("submitProperty")}</span>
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

            {/* Pay As You Go Modal */}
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
            />

            <Dialog open={showViewPlansConfirmDialog} onOpenChange={handleViewPlansDialogChange}>
                <DialogContent className="max-w-md rounded-2xl p-0 gap-0 border-none overflow-hidden [&>button]:hidden">
                    <DialogDescription className="sr-only">
                        {t("viewPlansBeforeLeavingDescription")}
                    </DialogDescription>

                    <div className="bg-white p-4 md:p-6">
                        <DialogHeader className="flex flex-row items-center justify-between gap-4 text-left">
                            <DialogTitle className="text-base md:text-xl font-semibold text-gray-900">
                                {t("viewPlansBeforeLeavingTitle")}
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
                            {t("viewPlansBeforeLeavingDescription")}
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
                onPaymentFailed={() => {
                    setShowPaymentSelection(false);
                    setShowPayAsYouGoModal(false);
                }}
            />
        </div>
    );
};

export default AddProperty;