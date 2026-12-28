"use client";
import { useState, useEffect, useMemo } from 'react';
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
import { generateAIPropertyDescriptionApi, generateAIPropertyMetaDataApi, generateListingWithAiApi, getCurrencies, getCategoriesApi, getFacilitiesApi, postPropertyApi, getPackagesApi, getPaymentSettingsApi } from '@/api/apiRoutes';
import api from '@/api/axiosMiddleware';
import { createDefaultPgData, buildPgPayload } from '@/components/forms/PgInventoryFields';
import ImageWithPlaceholder from '@/components/image-with-placeholder/ImageWithPlaceholder';
import toast from 'react-hot-toast';
import { generateSlug, isGeminiAiEnabled } from '@/utils/helperFunction';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import FacilitiesComponent from '@/components/reusable-components/add-property/FacilitiesComponent';
import OutdoorFacilitiesComponent from '@/components/reusable-components/add-property/OutdoorFacilitiesComponent';
import LocationComponent from '@/components/reusable-components/add-property/LocationComponent';
import ImagesVideoTab from '@/components/reusable-components/add-property/ImagesVideoTab';
import CategoryChangeDialog from '@/components/reusable-components/add-property/CategoryChangeDialog';
import ListingMethodStep from '@/components/ai-listing/ListingMethodStep';
import CategoryTiles from '@/components/ai-listing/CategoryTiles';
import AiInputStep from '@/components/ai-listing/AiInputStep';
import AiGeneratingStep from '@/components/ai-listing/AiGeneratingStep';
import PropertyListingPreview from '@/components/listing-preview/PropertyListingPreview';
import EditSectionModal from '@/components/listing-preview/EditSectionModal';
import PropertySectionEditor, { PROPERTY_SECTION_VALIDATION, PROPERTY_SECTION_TITLES } from '@/components/listing-preview/PropertySectionEditor';
import { mapPropertyListing } from '@/utils/aiListingMapper';
import { validatePropertySection, findFirstInvalidSection } from '@/utils/listing/sectionValidators';
import { getRequiredListingLanguage, getListingTitleForLanguage, getListingTextError } from '@/utils/listingCountryHelpers';
import SEODetailsTab from '@/components/reusable-components/add-property/SEODetailsTab';
import PropertyDetailsTab from '@/components/reusable-components/add-property/PropertyDetailsTab';
import React from 'react';
import Swal from 'sweetalert2';
import successMark from '@/assets/SuccessTick.gif';
import { checkPackageAvailable } from '@/utils/checkPackages/checkPackage';
import { PackageTypes } from '@/utils/checkPackages/packageTypes';
import { useQuery } from '@tanstack/react-query';
import { packagesQueryDef } from '@/lib/subscriptionQueries';
import PayAsYouGoModal from '@/components/modal/PayAsYouGoModal';
import PaymentSelectionModalWrapper from '@/components/modal/PaymentSelectionModalWrapper';
import { AiOutlineClose } from 'react-icons/ai';
import { FiAlertCircle, FiArrowLeft, FiArrowRight, FiCheck, FiSave } from 'react-icons/fi';
import { HiOutlineSquares2X2 } from 'react-icons/hi2';
import { useLocalizedNavigate } from "@/hooks/useLocalizedNavigate";
import useUnsavedGuard from "@/hooks/useUnsavedGuard";

const ActiveListingDurationBanner = () => {
    const t = useTranslation();
    const { data: pkgRes } = useQuery({ ...packagesQueryDef(), staleTime: 60_000 });
    const activePkg = (pkgRes?.active_packages || []).find((p) => p?.is_active) || null;
    if (!activePkg && !pkgRes?.user_pay_as_you_go_credits) return null;

    const liveLabel = activePkg?.list_duration_type === "Custom" && activePkg?.custom_duration
        ? `${activePkg.custom_duration} ${t("days") || "Days"}`
        : activePkg?.list_duration_type || null;

    if (!liveLabel) return null;

    return (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-foreground">
            <span className="font-semibold text-primary">
                {activePkg?.name}:
            </span>
            <span>
                {t("listingLiveDuration") || "Listing Live Duration"}: <strong>{liveLabel}</strong>
            </span>
            {Boolean(activePkg?.allows_reusable_slots) && (
                <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[10px] font-bold text-blue-700 dark:text-blue-300">
                    {t("reusableSlots") || "Reusable Slots"}
                </span>
            )}
        </div>
    );
};

const AddProperty = () => {
    const router = useRouter();
    const { push } = useLocalizedNavigate();
    const { lang } = router?.query;
    const websettings = useSelector(state => state.WebSetting?.data);
    const userData = useSelector(state => state.User?.data);
    const languages = useSelector(state => state.LanguageSettings?.languages) || [];
    const activeLanguage = useSelector(state => state.LanguageSettings?.active_language);
    const t = useTranslation();
    const [activeTab, setActiveTab] = useState("categories");
    // null until the agent picks a listing method (stays "manual" when AI is off)
    const [listingMode, setListingMode] = useState(null);
    const [aiScreen, setAiScreen] = useState("input");
    // Preview section whose edit modal is open
    const [editSection, setEditSection] = useState(null);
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
    const [isAiDraft, setIsAiDraft] = useState(false);
    // An AI-suggested address has no pin; it counts as confirmed once the agent picks or drags a place on the map
    const [isAiLocationConfirmed, setIsAiLocationConfirmed] = useState(false);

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
                setListingCountry(matched);
            }
        } else if (!activeCountry?.id) {
            setListingCountry("all");
        }
    }, [activeCountry, countries]);

    // Keep the selected language tab in sync when the site language changes
    // (e.g. via the header country switcher) while this tab is open.
    useEffect(() => {
        setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
    }, [activeLanguageObj, activeLanguage]);

    const isUserRoute = router?.asPath?.includes("/user/");


    // Tab components
    const tabItems = [
        { id: "categories", label: t("categories") },
        { id: "location", label: t("location") },
        { id: "propertyDetails", label: t("propertyDetails") },
        { id: "imagesVideo", label: t("imagesVideo") },
        { id: "facilities", label: t("facilities") },
        { id: "outdoorFacilities", label: t("outdoorFacilities") },
        { id: "seoSettings", label: t("seoSettings") },
    ];

    // Facility Distances Form State
    const [facilityDistances, setFacilityDistances] = useState({});

    // Category parameters form state
    const [parameterFormData, setParameterFormData] = useState({});
    // Property Details Form State
    const [selectedCategory, setSelectedCategory] = useState("");
    const [pendingCategoryChange, setPendingCategoryChange] = useState(null);
    const [showLocationChangeDialog, setShowLocationChangeDialog] = useState(false);
    const [showCategoryStepDialog, setShowCategoryStepDialog] = useState(false);
    const [pendingTypeChange, setPendingTypeChange] = useState(null);
    // Kept here rather than in the input step, which unmounts whenever the user steps back to the location screen
    const [aiPrompt, setAiPrompt] = useState("");
    const [aiSnapshot, setAiSnapshot] = useState(null);

    // Warn before leaving mid-flow: after AI has consumed a credit, or once a manual listing has started (category picked)
    const isManualInProgress = (!isGeminiAiEnabled(websettings) || listingMode === "manual") && !!selectedCategory;
    const { bypassGuard } = useUnsavedGuard(isAiDraft || isManualInProgress, {
        title: t("unsavedGuardTitle"),
        text: isAiDraft ? t("unsavedGuardText") : t("unsavedGuardManualText"),
        confirmButtonText: t("unsavedGuardConfirm"),
        cancelButtonText: t("unsavedGuardCancel"),
    });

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
        area: "",
        society: "",
        pincode: "",
        landmark: "",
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
        // The pin was confirmed for the old country's map, so the new centre needs a fresh confirmation
        if (isAiDraft) setIsAiLocationConfirmed(false);
        // Place search is limited to the country, so the previous place no longer applies and must be chosen again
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
        mediaFormData,
        needsLocationPin: isAiDraft && !isAiLocationConfirmed
    });

    // Returns true when the step was left, so callers can tell a failed validation from a move
    const handleCheckRequiredFields = (currentTab, nextTab) => {
        if (currentTab === "seoSettings" && nextTab === null) {
            handleSubmitWithPackageCheck();
            return false;
        }
        const message = validatePropertySection(currentTab, getValidationCtx());
        if (message) {
            if (currentTab === "propertyDetails") openRequiredLanguageIfTextMissing(message);
            toast.error(message);
            return false;
        }
        if (nextTab) setActiveTab(nextTab);
        return true;
    };

    // A missing title/description is missing in the required language, so open that pill instead of leaving the agent on another one
    const openRequiredLanguageIfTextMissing = (message) => {
        const requiredLanguage = getRequiredListingLanguage({ listingCountry, languages, defaultLanguageCode: defaultLanguage });
        const textError = getListingTextError({
            t,
            requiredLanguage,
            defaultLanguageCode: defaultLanguage,
            plainTitle: propertyFormData.propertyTitle,
            plainDescription: propertyFormData.propertyDescription,
            translations
        });
        if (requiredLanguage && textError && textError === message) setSelectedLanguage(requiredLanguage);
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
        if (value === "preview") {
            handleGoToPreview();
            return;
        }
        const currentIndex = tabOrder.indexOf(activeTab);
        const targetIndex = tabOrder.indexOf(value);

        // If navigating backwards or to the same tab, allow without validation
        if (targetIndex <= currentIndex) {
            setActiveTab(value);
            setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
            return;
        }

        // Only validate when moving forward
        // Only a real move resets the language; after a failed check the agent stays on the pill they were editing
        if (handleCheckRequiredFields(activeTab, value)) {
            setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
        }
    };

    const hasFilledFacilities = Object.values(parameterFormData || {}).some((value) => (Array.isArray(value) ? value.length > 0 : value !== undefined && value !== null && value !== ""));

    // Facilities are category-specific, so switching a category asks first and clears them on confirm
    // Manual asks only when facilities are filled; AI asks only while generated output exists, since that is what a change discards
    const requestCategoryChange = (nextCategory, afterChange) => {
        const hasWorkToLose = isAiMode ? isAiDraft : hasFilledFacilities;
        if (!selectedCategory || nextCategory?.id === selectedCategory.id || !hasWorkToLose) {
            if (selectedCategory && nextCategory?.id !== selectedCategory.id) setParameterFormData({});
            setSelectedCategory(nextCategory);
            afterChange?.();
            return;
        }
        setPendingCategoryChange({ nextCategory, afterChange });
    };

    const handleConfirmCategoryChange = () => {
        const { nextCategory, afterChange } = pendingCategoryChange;
        setSelectedCategory(nextCategory);
        setParameterFormData({});
        // The AI output was written for the old category, so the listing has to be generated again
        setIsAiDraft(false);
        setPendingCategoryChange(null);
        afterChange?.();
    };

    const handleCancelCategoryChange = () => setPendingCategoryChange(null);

    // The AI output was written for the old location, so changing it means generating again
    const handleGoToAiLocation = () => {
        if (isAiDraft) {
            setShowLocationChangeDialog(true);
            return;
        }
        setActiveTab("aiLocation");
    };

    // The AI output was written for the chosen category, so opening the category step means generating again
    const handleGoToAiInput = () => {
        if (isAiDraft) {
            setShowCategoryStepDialog(true);
            return;
        }
        // Location is only checked when moving on from it, so stepping back to the input never blocks on it
        if (activeTab === "aiLocation") {
            handleContinueFromAiLocation();
            return;
        }
        setActiveTab("aiInput");
    };

    const handleConfirmTypeChange = () => {
        pendingTypeChange.apply();
        setPendingTypeChange(null);
        setIsAiDraft(false);
        setEditSection(null);
        setActiveTab("aiInput");
    };

    // The preview's details sheet edits the generated listing in place, but a different type no longer fits the AI text, so it asks first
    const handleSheetUpdatePropertyForm = (e, customName, customValue) => {
        const isTypeField = customName === "propertyType" || customName === "rentDuration";
        const nextValue = customValue !== undefined ? customValue : e;
        if (isAiDraft && isTypeField && propertyFormData[customName] !== nextValue) {
            setPendingTypeChange({ apply: () => handleUpdatePropertyForm(e, customName, customValue) });
            return;
        }
        handleUpdatePropertyForm(e, customName, customValue);
    };

    const handleConfirmCategoryStep = () => {
        setIsAiDraft(false);
        setShowCategoryStepDialog(false);
        setActiveTab("aiInput");
    };

    const handleConfirmLocationChange = () => {
        setIsAiDraft(false);
        setShowLocationChangeDialog(false);
        setActiveTab("aiLocation");
    };

    // Location is baked into the AI output, so the preview's location edit goes through the same regenerate warning
    const handleEditSection = (section) => {
        if (isAiDraft && section === "location") {
            setShowLocationChangeDialog(true);
            return;
        }
        setEditSection(section);
    };

    // Select Category
    const handleSelectCategory = (category) => {
        requestCategoryChange(category, () => setActiveTab("location"));
    };
    const handleRemoveCategory = () => {
        requestCategoryChange("", () => setActiveTab("categories"));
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
        setIsAiLocationConfirmed(true);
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
                        (item) => item.type === "property" && Number(item.status) === 1
                    );
                    setPayAsYouGoData(propertyPayAsYouGo || null);
                } catch (err) {
                    console.error("Error fetching pay as you go data:", err);
                    setPayAsYouGoData(null);
                }

                if (propertyPayAsYouGo && propertyPayAsYouGo.id) {
                    setHasPendingPayAsYouGoSubmission(true);
                    setShowPayAsYouGoModal(true);
                } else if (!isUserRoute) {
                    setHasPendingPayAsYouGoSubmission(false);
                    setShowPayAsYouGoModal(false);
                    const result = await Swal.fire({
                        title: t("oops"),
                        text: t("noSubscriptionSavePropertyDraftPrompt"),
                        icon: "warning",
                        showCancelButton: true,
                        confirmButtonText: t("yes"),
                        cancelButtonText: t("no"),
                        allowOutsideClick: false,
                        customClass: {
                            confirmButton: "Swal-confirm-buttons",
                            cancelButton: "Swal-cancel-buttons",
                        },
                        reverseButtons: true,
                    });

                    if (result.isConfirmed) {
                        const submitted = await handlePostProperty(null, { showSwal: false, isDraft: true, navigate: false });
                        if (submitted) {
                            push("/agent/packages");
                        }
                    } else if (result.dismiss === Swal.DismissReason.cancel) {
                        bypassGuard();
                        push("/agent/packages");
                    }
                } else {
                    setHasPendingPayAsYouGoSubmission(false);
                    setShowPayAsYouGoModal(false);
                    push(`/subscription-plan`);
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
            const submitted = await handlePostProperty(null, { showSwal: false, isDraft: true, navigate: false });
            if (submitted) {
                setShowViewPlansConfirmDialog(false);
                push(isUserRoute ? "/subscription-plan" : "/agent/packages");
            }
        } finally {
            setIsDraftBeforeViewPlansProcessing(false);
        }
    };

    const handleViewMorePlansWithoutDraft = () => {
        setShowViewPlansConfirmDialog(false);
        push(isUserRoute ? "/subscription-plan" : "/agent/packages");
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
        const { showSwal = true, isDraft = false, navigate = true } = options;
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

            // Format translations for API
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
                area: hasUserLocation ? selectedLocationAddress.area : "",
                society: hasUserLocation ? selectedLocationAddress.society : "",
                project_suggestion_id: selectedLocationAddress.project_suggestion_id || "",
                location_society_id: selectedLocationAddress.location_society_id || "",
                pincode: hasUserLocation ? selectedLocationAddress.pincode : "",
                landmark: hasUserLocation ? selectedLocationAddress.landmark : "",
                latitude: hasUserLocation && selectedLocationAddress.latitude ? selectedLocationAddress.latitude : "",
                longitude: hasUserLocation && selectedLocationAddress.longitude ? selectedLocationAddress.longitude : "",
                address: hasUserLocation ? selectedLocationAddress.formattedAddress : "",
                price: propertyFormData.propertyPrice,
                currency_id: propertyFormData.currency_id,
                ...(listingCountry && listingCountry !== "all" ? { country_id: listingCountry.id } : {}),
                category_id: selectedCategory?.id,
                property_type: propertyFormData.propertyType?.toLowerCase() === "sell" ? "0" : "1", // 0 for Sell, 1 for Rent
                ...(propertyFormData.listing_type_id ? { listing_type_id: propertyFormData.listing_type_id } : {}),
                ...(propertyFormData.listing_type ? { listing_type: propertyFormData.listing_type } : {}),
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
                const isPgSelected =
                    Boolean(propertyFormData.enable_pg_inventory) ||
                    String(propertyFormData.listing_type || '').toLowerCase() === 'pg';
                const createdId =
                    response?.data?.id ??
                    (Array.isArray(response?.data) ? response.data[0]?.id : undefined);
                if (isPgSelected && createdId) {
                    const pgPayload = buildPgPayload(pgData);
                    if (pgPayload) {
                        try {
                            await api.post(`v1/properties/${createdId}/pg-inventory`, pgPayload);
                        } catch (pgErr) {
                            toast.error(
                                pgErr?.response?.data?.message ||
                                'Property saved, but PG bed inventory could not be saved. You can update it from the property details page.'
                            );
                        }
                    }
                }
                setIsAiDraft(false);
                bypassGuard();
                if (isDraft) {
                    toast.success(t("propertySavedAsDraft"));
                    if (navigate) {
                        push(isUserRoute ? `/user/listings?tab=properties` : `/agent/properties`);
                    }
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
                        // Smaller image and title below sm so the popup stays balanced on narrow phones
                        customClass: {
                            image: "!w-24 !h-24 sm:!w-40 sm:!h-40",
                            title: "!text-xl sm:!text-3xl",
                            htmlContainer: "!text-sm sm:!text-base",
                            confirmButton: "Swal-confirm-buttons",
                            cancelButton: "Swal-cancel-buttons",
                        },
                        confirmButtonText: t("viewProperties"),
                    });
                    push(`${isUserRoute ? `/user/listings?tab=properties` : `/agent/properties`}`);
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
            const locationStr = selectedLocationAddress.formattedAddress || selectedLocationAddress.address || selectedLocationAddress.area || [selectedLocationAddress.city, selectedLocationAddress.state, selectedLocationAddress.country].filter(Boolean).join(", ") || "";
            const response = await generateAIPropertyDescriptionApi({
                entity_type: "property",
                title: translations.find(tr => tr.language_id === selectedLanguage?.id)?.title || propertyFormData.propertyTitle || "",
                category_id: selectedCategory?.id,
                language_id: selectedLanguage?.id,
                property_type: propertyFormData.propertyType?.toLowerCase(),
                location: locationStr,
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
            const locationStr = selectedLocationAddress.formattedAddress || selectedLocationAddress.address || selectedLocationAddress.area || [selectedLocationAddress.city, selectedLocationAddress.state, selectedLocationAddress.country].filter(Boolean).join(", ") || "";
            const response = await generateAIPropertyMetaDataApi({
                entity_type: "property",
                title: getAnyListingTitle(),
                category_id: selectedCategory?.id,
                language_id: selectedLanguage?.id,
                property_type: propertyFormData.propertyType?.toLowerCase(),
                location: locationStr,
                city: selectedLocationAddress.city,
                state: selectedLocationAddress.state,
                country: selectedLocationAddress.country
            })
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

    const showMethodStep = isGeminiAiEnabled(websettings);
    // Without AI there is no method choice, so the agent goes straight into the manual steps
    const effectiveMode = showMethodStep ? listingMode : "manual";
    // The preview cards carry their own borders, so the step card around them drops its frame, divider and padding to avoid a box inside a box
    const isAiMode = effectiveMode === "ai";

    const methodStep = {
        id: "method",
        title: t("listingMethod"),
        subtitle: t("aiOrManual"),
        headerTitle: t("aiMethodTitleProperty"),
        headerSubtitle: t("aiMethodChooseDesc"),
    };
    const previewStep = {
        id: "preview",
        title: t("previewProperty"),
        subtitle: t("reviewAndSubmit"),
        headerTitle: t("previewProperty"),
        headerSubtitle: t("previewPropertyDesc"),
    };
    const aiLocationStep = {
        id: "aiLocation",
        title: t("location"),
        subtitle: t("addressAndMap"),
        headerTitle: t("location"),
        headerSubtitle: t("aiLocationStepDescProperty"),
    };
    const aiInputStep = {
        id: "aiInput",
        title: t("aiDescribeStepTitle"),
        subtitle: t("aiCategoryAndPrompt"),
        headerTitle: t("aiDescribeStepTitle"),
        headerSubtitle: t("aiGenerateStepSubtitle"),
    };
    const manualSteps = [
        {
            id: "categories",
            number: 1,
            title: t("categories"),
            subtitle: t("propertyType"),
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
        previewStep,
    ];
    const rawSteps = effectiveMode === null ? [methodStep]
        : isAiMode ? [methodStep, aiLocationStep, aiInputStep, previewStep]
        : showMethodStep ? [methodStep, ...manualSteps] : manualSteps;
    const steps = rawSteps.map((step, index) => ({ ...step, number: index + 1 }));

    const tabOrder = ["categories", "location", "propertyDetails", "imagesVideo", "facilities", "outdoorFacilities", "seoSettings", "preview"];
    const currentStepId = effectiveMode === null ? "method" : activeTab;
    // Tab bodies only render once a method is chosen, so the Method screen never shows beside a stale step
    const bodyTab = effectiveMode === null ? "method" : activeTab;
    const currentStepIndex = Math.max(0, tabOrder.indexOf(activeTab));
    const currentStepInfo = steps.find((step) => step.id === currentStepId) || steps[0];
    const activeStepPosition = Math.max(0, steps.findIndex((step) => step.id === currentStepId));
    // The listing is complete enough to preview once these steps pass; SEO has no required fields
    const previewGuardOrder = ["categories", "location", "propertyDetails", "imagesVideo", "facilities", "outdoorFacilities"];

    // The preview step cannot be submitted until the photo the AI path leaves out is added
    const isTitleImageMissing = activeTab === "preview" && !(mediaFormData.titleImages?.length > 0);
    // The AI path starts from a location so the model does not have to guess it
    // The generate API needs numeric coordinates as well as the address parts
    const hasAiLocationPin = Boolean(selectedLocationAddress.latitude && selectedLocationAddress.longitude);
    const hasListingCountry = Boolean(listingCountry && listingCountry !== "all" && listingCountry?.id);
    const isAiLocationMissing = activeTab === "aiLocation" && (!hasListingCountry || Boolean(validatePropertySection("location", getValidationCtx())) || !hasAiLocationPin);
    const stepHint = isTitleImageMissing ? t("addTitleImageToSubmit") : isAiLocationMissing ? t("aiSetLocationToContinue") : "";

    const handleGoToPreview = () => {
        const invalid = findFirstInvalidSection(previewGuardOrder, validatePropertySection, getValidationCtx());
        if (invalid) {
            toast.error(invalid.message);
            setActiveTab(invalid.section);
            return;
        }
        setActiveTab("preview");
        setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
    };

    const handleSubmitFromPreview = () => {
        const invalid = findFirstInvalidSection(previewGuardOrder, validatePropertySection, getValidationCtx());
        if (!invalid) {
            handleSubmitWithPackageCheck();
            return;
        }
        toast.error(invalid.message);
        const section = Object.keys(PROPERTY_SECTION_VALIDATION).find((key) => PROPERTY_SECTION_VALIDATION[key] === invalid.section);
        // The category lives in the details modal, so a missing one opens that
        setEditSection(section || "details");
    };

    const handleNextStep = () => {
        if (activeTab === "preview") {
            handleSubmitFromPreview();
            return;
        }
        if (activeTab === "aiLocation") {
            handleContinueFromAiLocation();
            return;
        }
        if (activeTab === "seoSettings") {
            handleGoToPreview();
            return;
        }
        handleCheckRequiredFields(activeTab, tabOrder[currentStepIndex + 1]);
    };

    // One country control: the address card's Country picks the listing country (currency, language) and fills the address country
    const handleAiCountryChange = (country) => {
        handleListingCountryChange(country);
        setSelectedLocationAddress(prev => ({ ...prev, country: country?.name || "" }));
    };

    const handleContinueFromAiLocation = () => {
        const message = (!hasListingCountry && t("pleaseSelectCountry")) || validatePropertySection("location", getValidationCtx()) || (!hasAiLocationPin && t("aiLocationPinRequired"));
        if (message) {
            toast.error(message);
            return;
        }
        setActiveTab("aiInput");
    };

    const handlePrevStep = () => {
        if (activeTab === "aiLocation") {
            if (isAiDraft) {
                Swal.fire({
                    title: t("discardAiDraftConfirmTitle"),
                    text: t("discardAiDraftConfirmText"),
                    icon: "warning",
                    showCancelButton: true,
                    confirmButtonText: t("unsavedGuardConfirm"),
                    cancelButtonText: t("unsavedGuardCancel"),
                    customClass: {
                        confirmButton: "Swal-confirm-buttons",
                        cancelButton: "Swal-cancel-buttons",
                    },
                    reverseButtons: true,
                }).then((result) => {
                    if (result.isConfirmed) {
                        setIsAiDraft(false);
                        setListingMode(null);
                    }
                });
                return;
            }
            setListingMode(null);
            return;
        }
        if (activeTab === "preview" && isAiMode) {
            handleGoToAiInput();
            return;
        }
        if (currentStepIndex > 0) {
            setActiveTab(tabOrder[currentStepIndex - 1]);
            setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
        }
    };

    const handleStepClick = (id) => {
        if (id === "method") {
            if (isAiDraft) {
                Swal.fire({
                    title: t("discardAiDraftConfirmTitle"),
                    text: t("discardAiDraftConfirmText"),
                    icon: "warning",
                    showCancelButton: true,
                    confirmButtonText: t("unsavedGuardConfirm"),
                    cancelButtonText: t("unsavedGuardCancel"),
                    customClass: {
                        confirmButton: "Swal-confirm-buttons",
                        cancelButton: "Swal-cancel-buttons",
                    },
                    reverseButtons: true,
                }).then((result) => {
                    if (result.isConfirmed) {
                        setIsAiDraft(false);
                        setListingMode(null);
                    }
                });
                return;
            }
            setListingMode(null);
            return;
        }
        if (isAiMode) {
            if (id === "aiLocation") handleGoToAiLocation();
            else if (id === "aiInput") handleGoToAiInput();
            else if (isAiDraft) setActiveTab("preview");
            return;
        }
        handleTabChange(id);
    };

    const handleChooseAi = () => {
        setListingMode("ai");
        setActiveTab("aiLocation");
        setAiScreen("input");
    };

    const handleChooseManual = () => {
        setListingMode("manual");
        setActiveTab("categories");
    };

    // Writes an AI draft into the form; media is never touched and fields the draft left empty keep their current values
    const handleApplyAiListing = (response, currencyId = "") => {
        const draft = mapPropertyListing({
            response,
            categories,
            languages,
            defaultLanguageCode: defaultLanguage,
            slugify: generateSlug,
            basics: {
                categoryId: selectedCategory?.id,
                propertyType: propertyFormData.propertyType,
                rentDuration: propertyFormData.rentDuration
            }
        });
        if (draft.category) setSelectedCategory(draft.category);
        // The details tab normally locks the currency on mount; the AI path skips that tab, so it is resolved here
        setPropertyFormData(prev => ({ ...prev, currency_id: prev.currency_id || currencyId, ...draft.propertyFormData }));
        setSeoFormData(prev => ({ ...prev, ...draft.seoFormData }));
        setTranslations(draft.translations);
        setParameterFormData(prev => ({ ...prev, ...draft.parameterFormData }));
        setFacilityDistances(prev => ({ ...prev, ...draft.facilityDistances }));
        // The agent picked the location before generating, so it stays and is confirmed once it carries a pin
        setIsAiDraft(true);
        setIsAiLocationConfirmed(Boolean(selectedLocationAddress.latitude && selectedLocationAddress.longitude));
        setAiScreen("input");
        setActiveTab("preview");
        setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
    };

    // The axios interceptor rejects with the response body (an object with a message), other failures are plain Errors
    const getAiErrorMessage = (error, fallback) =>
        (typeof error === "string" ? error : error?.message || error?.error) || fallback;

    // Mirrors PropertyDetailsTab: the listing currency is the picked country's, or the system default when "All" is picked
    const resolveListingCurrencyId = async () => {
        const country = listingCountry !== "all" ? listingCountry : null;
        if (country?.currency_id) return country.currency_id;
        const code = country ? country.currency_code : websettings?.selected_currency_data?.code;
        if (!code) return "";
        try {
            const res = await getCurrencies();
            return (res?.data || []).find((currency) => currency.code === code)?.id ?? "";
        } catch (error) {
            console.error("Failed to fetch currencies:", error);
            return "";
        }
    };

    const getAiLocationParams = () => ({
        address: selectedLocationAddress.formattedAddress,
        city: selectedLocationAddress.city,
        state: selectedLocationAddress.state,
        country: selectedLocationAddress.country,
        latitude: selectedLocationAddress.latitude,
        longitude: selectedLocationAddress.longitude
    });

    // Category, listing type and location are what the last generation used, so a prompt written for them goes stale once either changes
    const aiContextKey = [selectedCategory?.id, propertyFormData.propertyType, propertyFormData.rentDuration, selectedLocationAddress.city, selectedLocationAddress.state, selectedLocationAddress.country].join("|");
    const isPromptContextChanged = Boolean(aiSnapshot?.contextKey) && aiPrompt.trim() === aiSnapshot.prompt && aiContextKey !== aiSnapshot.contextKey;

    // The key is read once the generated listing has landed, because applying it can fill in the address and category itself
    useEffect(() => {
        if (!isAiDraft || !aiSnapshot || aiSnapshot.contextKey !== null) return;
        setAiSnapshot((prev) => ({ ...prev, contextKey: aiContextKey }));
    }, [isAiDraft, aiSnapshot, aiContextKey]);

    // Back on the method screen means the AI attempt is abandoned, so the next one starts blank
    useEffect(() => {
        if (listingMode !== null) return;
        setAiPrompt("");
        setAiSnapshot(null);
    }, [listingMode]);

    const handleGenerate = async ({ prompt }) => {
        setAiScreen("generating");
        const isRent = propertyFormData.propertyType === "Rent";
        try {
            const response = await generateListingWithAiApi({
                entityType: "property",
                prompt,
                countryId: listingCountry !== "all" ? listingCountry?.id : "",
                categoryId: selectedCategory?.id,
                propertyType: isRent ? "1" : "0",
                rentDuration: isRent ? propertyFormData.rentDuration : "",
                ...getAiLocationParams()
            });
            // The API wraps the draft as { error, message, data: { listing, base_language_id, currency_code, cached } }
            // Some deployments return the draft at the top level instead of inside the data envelope
            const draft = response?.data?.listing ? response.data : response;
            if (response?.error || !draft?.listing) {
                toast.error(getAiErrorMessage(response, t("aiGenerateFailed")));
                setAiScreen("input");
                return;
            }
            setAiSnapshot({ prompt, contextKey: null });
            handleApplyAiListing(draft, await resolveListingCurrencyId());
        } catch (error) {
            toast.error(getAiErrorMessage(error, t("aiGenerateFailed")));
            setAiScreen("input");
        }
    };

    const previewFormState = useMemo(
        () => ({ propertyFormData, mediaFormData, parameterFormData, facilityDistances, facilities, categories, selectedCategory, selectedLocationAddress, seoFormData, translations }),
        [propertyFormData, mediaFormData, parameterFormData, facilityDistances, facilities, categories, selectedCategory, selectedLocationAddress, seoFormData, translations]
    );

    const handleModalDone = () => {
        const ctx = getValidationCtx();
        // The details modal also hosts the category picker, so a missing category must keep it open
        const message = (editSection === "details" && validatePropertySection("categories", ctx))
            || validatePropertySection(PROPERTY_SECTION_VALIDATION[editSection], ctx);
        if (message) {
            toast.error(message);
            return;
        }
        setEditSection(null);
    };

    const handleModalRemoveCategory = () => requestCategoryChange("");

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
                        {t("addProperty")}
                    </h1>
                    <p className="text-xs sm:text-sm font-medium text-muted-foreground leading-relaxed sm:leading-normal">
                        {t("addPropertySubtitle")}
                    </p>
                </div>
            </div>

            {/* Main Stepper + Content Layout */}
            <div className="flex flex-col lg:flex-row gap-3 sm:gap-6 items-start">
                {/* Left Stepper Sidebar */}
                <div className="w-full lg:w-[300px] xl:w-[320px] shrink-0 bg-card text-card-foreground rounded-2xl border border-border shadow-card p-2 sm:p-3 lg:p-3 xl:p-4 flex flex-row lg:flex-col gap-2 lg:gap-1 overflow-x-auto lg:overflow-visible no-scrollbar self-start">
                    {steps.map((step, index) => {
                        const isActive = currentStepId === step.id;
                        const isCompleted = index < activeStepPosition;
                        return (
                            <button
                                key={step.id}
                                type="button"
                                onClick={() => handleStepClick(step.id)}
                                disabled={aiScreen === "generating"}
                                className={`shrink-0 lg:w-full text-start p-2.5 sm:p-3.5 lg:p-3 xl:p-4 rounded-xl flex items-center gap-2.5 sm:gap-3.5 lg:gap-3 xl:gap-4 transition-all duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 min-w-max lg:min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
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
                                    {isCompleted ? (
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
                    {effectiveMode === null && (
                        <p className="hidden lg:block px-3 pb-2 text-sm font-medium text-muted-foreground leading-snug">{t("aiMethodHint")}</p>
                    )}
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
                            {effectiveMode !== null && (
                                <div className="px-3 py-1 sm:px-4 sm:py-1 bg-primary/10 rounded-full flex justify-center items-center shrink-0 self-start sm:self-auto">
                                    <span className="text-primary text-xs sm:text-sm font-bold leading-4 tracking-wider uppercase">
                                        {t("step")} {currentStepInfo.number} {t("of")} {steps.length}
                                    </span>
                                </div>
                            )}
                        </div>
                        <ActiveListingDurationBanner />

                        {/* Step Body Content */}
                        <div id="listing-step-body" className="w-full flex-1 flex flex-col justify-start items-start gap-3 sm:gap-4 scroll-mt-24">
                            {effectiveMode === null && (
                                <ListingMethodStep entityType="property" manualStepCount={manualSteps.length} onChooseAi={handleChooseAi} onChooseManual={handleChooseManual} />
                            )}
                            {isAiMode && activeTab === "aiLocation" && (
                                <div className="w-full flex flex-col gap-3">
                                    <p className="text-muted-foreground text-sm sm:text-base font-medium px-2 sm:px-0">{t("aiLocationNote")}</p>
                                    <LocationComponent
                                    selectedLocationAddress={selectedLocationAddress}
                                    setSelectedLocationAddress={setSelectedLocationAddress}
                                    handleLocationSelect={handleLocationSelect}
                                    handleCheckRequiredFields={() => {}}
                                    listingCountry={listingCountry}
                                    countries={countries}
                                        onListingCountryChange={handleAiCountryChange}
                                        hideFooter={true}
                                    />
                                </div>
                            )}
                            {isAiMode && activeTab === "aiInput" && (
                                <div className={aiScreen === "input" ? "w-full" : "hidden"}>
                                    <AiInputStep
                                        entityType="property"
                                        categories={categories}
                                        isCategoriesLoading={isCategoriesLoading}
                                    hasMoreCategories={hasMoreCategories}
                                    isLoadingMoreCategories={isFetchingMore}
                                    onLoadMoreCategories={handleLoadMoreCategories}
                                        selectedCategory={selectedCategory}
                                        onSelectCategory={requestCategoryChange}
                                        typeValue={propertyFormData.propertyType}
                                        onChangeType={(value) => handleUpdatePropertyForm(null, "propertyType", value)}
                                        rentDuration={propertyFormData.rentDuration}
                                        onChangeRentDuration={(value) => handleUpdatePropertyForm(null, "rentDuration", value)}
                                        isGenerating={false}
                                        onGenerate={handleGenerate}
                                        prompt={aiPrompt}
                                        onChangePrompt={setAiPrompt}
                                        isPromptContextChanged={isPromptContextChanged}
                                        locationText={selectedLocationAddress.formattedAddress}
                                    onChangeLocation={handleGoToAiLocation}
                                    onBack={handleGoToAiLocation}
                                    />
                            
                                </div>
                            )}
                            {isAiMode && activeTab === "aiInput" && aiScreen === "generating" && <AiGeneratingStep />}
                            {activeTab === "preview" && effectiveMode !== null && (
                                <PropertyListingPreview
                                    formState={previewFormState}
                                    isAi={isAiDraft}
                                    languages={languages}
                                    translations={translations}
                                    selectedLanguage={selectedLanguage}
                                    onSelectLanguage={setSelectedLanguage}
                                    onEdit={handleEditSection}
                                    onRemoveGallery={(index) => handleRemoveGalleryImages(index)}
                                    onAddGalleryFiles={(files) => setMediaFormData(prev => ({ ...prev, galleryImages: [...(prev.galleryImages || []), ...files] }))}
                                    onAddTitleFile={(file) => setMediaFormData(prev => ({ ...prev, titleImages: [file] }))}
                                    onAddOgFile={(file) => handleFillSeoFormData(null, "ogImage", file)}
                                />
                            )}
                            {effectiveMode === "manual" && activeTab === "categories" ? (
                                <div className="w-full bg-card text-card-foreground rounded-2xl border border-border shadow-card flex flex-col justify-start items-start overflow-hidden">
                                    {/* Inner Header */}
                                    <div className="w-full p-3 sm:p-4 border-b border-border flex items-center gap-3 sm:gap-4">
                                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                                            <HiOutlineSquares2X2 className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                                        </div>
                                        <div className="flex-1 flex flex-col justify-start items-start gap-1">
                                            <h3 className="text-foreground text-lg sm:text-xl font-bold leading-tight sm:leading-6">
                                                {t("propertyCategory")}
                                            </h3>
                                            <p className="text-muted-foreground text-sm sm:text-base font-medium leading-5 sm:leading-6">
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
                                                        className={`h-16 w-full p-2 rounded-xl border transition-all duration-150 inline-flex items-center gap-3 sm:gap-4 text-start overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isSelected
                                                            ? "bg-primary border-primary text-primary-foreground"
                                                            : "bg-card border-border hover:border-primary/40 hover:bg-muted/50 text-foreground"
                                                            }`}
                                                    >
                                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${isSelected ? "bg-primary-foreground/15" : "bg-muted"}`}>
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
                                                                className={`font-semibold text-sm sm:text-base truncate w-full ${isSelected ? "text-primary-foreground" : "text-foreground"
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
                            {bodyTab === "propertyDetails" && (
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
                                    setListingCountry={handleListingCountryChange}
                                    pgData={pgData}
                                    onPgDataChange={setPgData}
                                    hideFooter={true}
                                />
                            )}

                            {bodyTab === "imagesVideo" && (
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

                            {bodyTab === "facilities" && (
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

                            {bodyTab === "outdoorFacilities" && (
                                <OutdoorFacilitiesComponent
                                    facilities={facilities}
                                    facilityDistances={facilityDistances}
                                    handleDistanceChange={handleDistanceChange}
                                    handleCheckRequiredFields={handleCheckRequiredFields}
                                    handleTabChange={handleTabChange}
                                    hideFooter={true}
                                />
                            )}

                            {bodyTab === "location" && (
                                <LocationComponent
                                    selectedLocationAddress={selectedLocationAddress}
                                    setSelectedLocationAddress={setSelectedLocationAddress}
                                    handleLocationSelect={handleLocationSelect}
                                    handleCheckRequiredFields={handleCheckRequiredFields}
                                    listingCountry={listingCountry}
                                    hideFooter={true}
                                />
                            )}

                            {bodyTab === "seoSettings" && (
                                <SEODetailsTab
                                    showLoader={showLoader}
                                    handleSubmit={() => handlePostProperty()}
                                    handleTabChange={handleTabChange}
                                    seoFormData={seoFormData}
                                    selectedLanguage={selectedLanguage}
                                    setSelectedLanguage={setSelectedLanguage}
                                    languages={languages}
                                    translations={translations}
                                    handleMultiLangChange={handleMultiLangChange}
                                    handleFillSeoFormData={handleFillSeoFormData}
                                    handleGenerateAIMetaData={handleGenerateAIMetaData}
                                    isMetaDataGenerating={isMetaDataGenerating}
                                    hideFooter={true}
                                />
                            )}
                        </div>
                    </div>
                    {stepHint && (
                        <p className="w-full px-3 sm:px-4 pb-2 flex items-center justify-end gap-1.5 text-xs sm:text-sm font-medium text-destructive">
                            <FiAlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>{stepHint}</span>
                        </p>
                    )}
                    {/* Bottom Step Action Bar; the method and AI input screens carry their own buttons */}
                    {effectiveMode !== null && activeTab !== "aiInput" && (
                    <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 pt-3 sm:pt-4 px-2 sm:px-0">
                        <div className="w-full sm:w-auto">
                            {currentStepIndex > 0 || activeTab === "aiLocation" ? (
                                <button
                                    type="button"
                                    onClick={handlePrevStep}
                                    disabled={showLoader || isCheckingPackage}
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
                            {!(isAiMode && activeTab !== "preview") && (
                                <button
                                    type="button"
                                    onClick={() => handlePostProperty(null, { showSwal: false, isDraft: true })}
                                    disabled={showLoader || isCheckingPackage}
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
                                disabled={showLoader || isCheckingPackage || isTitleImageMissing || isAiLocationMissing}
                                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-primary rounded-xl text-primary-foreground text-sm sm:text-base font-medium leading-5 sm:leading-6 flex justify-center items-center gap-1.5 hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {isCheckingPackage || (showLoader && activeAction === "submit") ? (
                                    <div className="flex items-center gap-2">
                                        <svg className="animate-spin h-4 w-4 text-primary-foreground" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <span>{t("processing")}</span>
                                    </div>
                                ) : activeTab === "preview" ? (
                                    <span>{t("submitProperty")}</span>
                                ) : (
                                    <>
                                        <span>{t("continue")}</span>
                                        <FiArrowRight className="w-4 h-4 text-primary-foreground rtl:rotate-180" />
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                    )}
                </div>
            </div>

            <EditSectionModal
                open={Boolean(editSection)}
                title={editSection ? t(PROPERTY_SECTION_TITLES[editSection]) : ""}
                onClose={() => setEditSection(null)}
                onDone={handleModalDone}
            >
                {editSection === "details" && !selectedCategory && (
                    <CategoryTiles
                        categories={categories}
                        isLoading={isCategoriesLoading}
                        selectedCategory={selectedCategory}
                        onSelect={setSelectedCategory}
                        hasMore={hasMoreCategories}
                        isLoadingMore={isFetchingMore}
                        onLoadMore={handleLoadMoreCategories}
                    />
                )}
                {editSection && (
                    <PropertySectionEditor
                        section={editSection}
                        selectedCategory={selectedCategory}
                        handleRemoveCategory={handleModalRemoveCategory}
                        // The category is fixed earlier (category step or describe step), so the sheet and dialog never show or reset it
                        hideCategory
                        // Country is set on the Location step or its pills, so the details sheet never asks for it again
                        hideListingCountry
                        countries={countries}
                        onListingCountryChange={handleAiCountryChange}
                        handleUpdatePropertyForm={handleSheetUpdatePropertyForm}
                        propertyFormData={propertyFormData}
                        selectedLocationAddress={selectedLocationAddress}
                        setSelectedLocationAddress={setSelectedLocationAddress}
                        handleLocationSelect={handleLocationSelect}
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
                        isCustomVideoUpload={isCustomVideoUpload}
                        parameterFormData={parameterFormData}
                        setParameterFormData={setParameterFormData}
                        categories={categories}
                        facilities={facilities}
                        facilityDistances={facilityDistances}
                        handleDistanceChange={handleDistanceChange}
                        seoFormData={seoFormData}
                        handleFillSeoFormData={handleFillSeoFormData}
                        handleGenerateAIMetaData={handleGenerateAIMetaData}
                        isMetaDataGenerating={isMetaDataGenerating}
                    />
                )}
            </EditSectionModal>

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

            <CategoryChangeDialog
                open={Boolean(pendingTypeChange)}
                title={t("regenerateListingTitle")}
                description={t("changeTypeRegenerateDescription")}
                confirmLabel={t("continue")}
                onConfirm={handleConfirmTypeChange}
                onCancel={() => setPendingTypeChange(null)}
            />

            <CategoryChangeDialog
                open={showCategoryStepDialog}
                title={t("regenerateListingTitle")}
                description={t("changeCategoryRegenerateDescription")}
                confirmLabel={t("continue")}
                onConfirm={handleConfirmCategoryStep}
                onCancel={() => setShowCategoryStepDialog(false)}
            />

            <CategoryChangeDialog
                open={showLocationChangeDialog}
                title={t("regenerateListingTitle")}
                description={t("changeLocationRegenerateDescription")}
                confirmLabel={t("continue")}
                onConfirm={handleConfirmLocationChange}
                onCancel={() => setShowLocationChangeDialog(false)}
            />

            <CategoryChangeDialog
                open={Boolean(pendingCategoryChange)}
                title={isAiDraft ? t("regenerateListingTitle") : undefined}
                description={isAiDraft ? t("changeCategoryRegenerateDescription") : undefined}
                confirmLabel={isAiDraft ? t("continue") : undefined}
                onConfirm={handleConfirmCategoryChange}
                onCancel={handleCancelCategoryChange}
            />

            <Dialog open={showViewPlansConfirmDialog} onOpenChange={handleViewPlansDialogChange}>
                <DialogContent className="max-w-md rounded-2xl p-0 gap-0 border border-border bg-card shadow-card overflow-hidden [&>button]:hidden">
                    <DialogDescription className="sr-only">
                        {t("viewPlansBeforeLeavingDescription")}
                    </DialogDescription>

                    <div className="bg-card p-4 md:p-6">
                        <DialogHeader className="flex flex-row items-center justify-between gap-4 text-start">
                            <DialogTitle className="text-base md:text-xl font-semibold text-foreground">
                                {t("viewPlansBeforeLeavingTitle")}
                            </DialogTitle>
                            <DialogClose asChild>
                                <button
                                    type="button"
                                    aria-label={t("close")}
                                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground hover:text-foreground transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <AiOutlineClose className="h-5 w-5" />
                                </button>
                            </DialogClose>
                        </DialogHeader>

                        <p className="mt-4 text-sm md:text-base text-muted-foreground">
                            {t("viewPlansBeforeLeavingDescription")}
                        </p>

                        <DialogFooter className="mt-8 flex flex-col sm:flex-row gap-3 sm:justify-end">
                            <button
                                type="button"
                                onClick={handleViewMorePlansWithoutDraft}
                                className="rounded-xl border border-border bg-card px-3 py-2 md:px-5 md:py-3 text-sm font-semibold text-foreground transition hover:bg-muted cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t("viewPlansWithoutDraft")}
                            </button>
                            <button
                                type="button"
                                onClick={handleViewMorePlansWithDraft}
                                disabled={isDraftBeforeViewPlansProcessing}
                                className="rounded-xl bg-primary px-3 py-2 md:px-5 md:py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                push={push}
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
