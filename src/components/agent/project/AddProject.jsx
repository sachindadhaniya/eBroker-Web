"use client";
import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from '@/components/context/TranslationContext';
import { PropertyCategoryCardSkeleton } from '@/components/skeletons';
import { generateAIPropertyDescriptionApi, generateAIPropertyMetaDataApi, generateListingWithAiApi, getCategoriesApi, postProjectApi, getPaymentSettingsApi, getPackagesApi } from '@/api/apiRoutes';
import ImageWithPlaceholder from '@/components/image-with-placeholder/ImageWithPlaceholder';
import toast from 'react-hot-toast';
import { generateSlug, isGeminiAiEnabled } from '@/utils/helperFunction';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import CategoryChangeDialog from '@/components/reusable-components/add-property/CategoryChangeDialog';
import LocationComponent from '@/components/reusable-components/add-property/LocationComponent';
import ImagesVideoTab from '@/components/reusable-components/add-project/ImagesVideoTab';
import ListingMethodStep from '@/components/ai-listing/ListingMethodStep';
import CategoryTiles from '@/components/ai-listing/CategoryTiles';
import AiInputStep from '@/components/ai-listing/AiInputStep';
import AiGeneratingStep from '@/components/ai-listing/AiGeneratingStep';
import ProjectListingPreview from '@/components/listing-preview/ProjectListingPreview';
import EditSectionModal from '@/components/listing-preview/EditSectionModal';
import ProjectSectionEditor, { PROJECT_SECTION_VALIDATION, PROJECT_SECTION_TITLES } from '@/components/listing-preview/ProjectSectionEditor';
import { mapProjectListing } from '@/utils/aiListingMapper';
import { validateProjectSection, findFirstInvalidSection } from '@/utils/listing/sectionValidators';
import { getRequiredListingLanguage, getListingTitleForLanguage, getListingTextError } from '@/utils/listingCountryHelpers';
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
import { FiAlertCircle, FiArrowLeft, FiArrowRight, FiCheck, FiSave } from 'react-icons/fi';
import { HiOutlineSquares2X2 } from 'react-icons/hi2';
import { useLocalizedNavigate } from "@/hooks/useLocalizedNavigate";
import useUnsavedGuard from "@/hooks/useUnsavedGuard";

const AddProject = () => {
    const router = useRouter();
    const { push } = useLocalizedNavigate();
    const { lang } = router?.query;

    const userData = useSelector(state => state.User?.data);
    const languages = useSelector(state => state.LanguageSettings?.languages) || [];
    const activeLanguage = useSelector(state => state.LanguageSettings?.active_language);
    const defaultLanguage = useSelector(state => state.LanguageSettings?.default_language);
    const websettings = useSelector(state => state.WebSetting?.data);
    const currentLocation = useSelector((state) => state.location);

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
    const [showLoader, setShowLoader] = useState(false);
    // Which footer action is in flight — drives which button shows its own spinner
    // (Back/Save as draft/Continue all still disable together while any action runs).
    const [activeAction, setActiveAction] = useState(null); // 'draft' | 'submit' | null
    const [isDescriptionGenerating, setIsDescriptionGenerating] = useState(false);
    const [isMetaDataGenerating, setIsMetaDataGenerating] = useState(false);
    const [isAiDraft, setIsAiDraft] = useState(false);
    // An AI-suggested address has no pin; it counts as confirmed once the agent picks or drags a place on the map
    const [isAiLocationConfirmed, setIsAiLocationConfirmed] = useState(false);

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
                setListingCountry(matched);
            }
        } else if (!activeCountry?.id) {
            setListingCountry("all");
        }
    }, [activeCountry, countries]);

    // Keep the selected language tab in sync when the site language changes
    useEffect(() => {
        setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
    }, [activeLanguageObj, activeLanguage]);

    const isUserRoute = router?.asPath?.includes("/user/");

    // Form States
    const [selectedCategory, setSelectedCategory] = useState("");
    const [pendingAiCategory, setPendingAiCategory] = useState(null);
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

    const [projectFormData, setProjectFormData] = useState({
        projectType: "upcoming",
        projectTitle: "",
        projectSlug: "",
        projectDescription: "",
        isPremiumProject: false,
        reraNumber: "",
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
        area: "",
        society: "",
        pincode: "",
        landmark: "",
        formattedAddress: "",
        latitude: "",
        longitude: ""
    });

    // Handle country changes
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
        floorFormData,
        needsLocationPin: isAiDraft && !isAiLocationConfirmed
    });

    // Returns true when the step was left, so callers can tell a failed validation from a move
    const handleCheckRequiredFields = (currentTab, nextTab) => {
        const tabOrder = ["categories", "location", "projectDetails", "imagesVideo", "floorDetails", "seoSettings", "preview"];
        const currentIndex = tabOrder.indexOf(currentTab);
        const nextIndex = tabOrder.indexOf(nextTab);

        if (nextTab && nextIndex !== -1 && nextIndex < currentIndex) {
            setActiveTab(nextTab);
            return true;
        }

        const message = validateProjectSection(currentTab, getValidationCtx());
        if (message) {
            if (currentTab === "projectDetails") openRequiredLanguageIfTextMissing(message);
            toast.error(message);
            return false;
        }

        if (nextTab === "submit" || (!nextTab && (currentTab === "seoSettings" || currentTab === "preview"))) {
            handleSubmitWithPackageCheck();
        } else if (nextTab) {
            setActiveTab(nextTab);
        }
        return true;
    };

    // A missing title/description is missing in the required language, so open that pill instead of leaving the agent on another one
    const openRequiredLanguageIfTextMissing = (message) => {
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
        if (requiredLanguage && textError && textError === message) setSelectedLanguage(requiredLanguage);
    };

    // The plain title is empty when the text lives only in the country's language, so fall back to the selected, then the required, language
    const getAnyListingTitle = () => {
        const titleFor = (language) => getListingTitleForLanguage({ language, defaultLanguageCode: defaultLanguage, plainTitle: projectFormData.projectTitle, translations });
        const requiredLanguage = getRequiredListingLanguage({ listingCountry, languages, defaultLanguageCode: defaultLanguage });
        return titleFor(selectedLanguage) || projectFormData.projectTitle?.trim() || titleFor(requiredLanguage);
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
        if (value === "preview") {
            handleGoToPreview();
            return;
        }
        const currentIndex = tabOrder.indexOf(activeTab);
        const targetIndex = tabOrder.indexOf(value);

        if (targetIndex <= currentIndex) {
            setActiveTab(value);
            setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
            return;
        }

        // Only a real move resets the language; after a failed check the agent stays on the pill they were editing
        if (handleCheckRequiredFields(activeTab, value)) {
            setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
        }
    };

    // The AI output was written for the old category, so changing it means generating again
    const handleSelectAiCategory = (category) => {
        if (!isAiDraft || !selectedCategory || category?.id === selectedCategory.id) {
            setSelectedCategory(category);
            return;
        }
        setPendingAiCategory(category);
    };

    const handleConfirmAiCategoryChange = () => {
        setSelectedCategory(pendingAiCategory);
        setIsAiDraft(false);
        setPendingAiCategory(null);
    };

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
    const handleSheetUpdateProjectForm = (e) => {
        const { name, value } = e?.target || {};
        if (isAiDraft && name === "projectType" && projectFormData.projectType !== value) {
            setPendingTypeChange({ apply: () => handleUpdateProjectForm({ target: { name, value, type: "radio" } }) });
            return;
        }
        handleUpdateProjectForm(e);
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

    const handleSelectCategory = (category) => {
        setSelectedCategory(category);
        setActiveTab("location");
        setSelectedLanguage(activeLanguageObj || activeLanguage || "English");
    };

    const handleRemoveCategory = () => {
        setSelectedCategory(null);
        setActiveTab("categories");
    };

    const handleLocationSelect = (address) => {
        setIsAiLocationConfirmed(true);
        setSelectedLocationAddress(prev => ({
            ...prev,
            city: address.city || prev.city,
            state: address.state || prev.state,
            country: address.country || prev.country,
            area: address.area || prev.area,
            society: address.society || prev.society,
            pincode: address.pincode || prev.pincode,
            landmark: address.landmark || prev.landmark,
            formattedAddress: address.formattedAddress || prev.formattedAddress,
            latitude: address.latitude || address.lat || prev.latitude,
            longitude: address.longitude || address.lng || prev.longitude
        }));
    };

    useEffect(() => {
        if (activeTab === "categories" && categories.length === 0) {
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
                        (item) => item.type === "project" && Number(item.status) === 1
                    );
                    setPayAsYouGoData(projectPayAsYouGo || null);
                } catch (err) {
                    console.error("Error fetching pay as you go data:", err);
                    setPayAsYouGoData(null);
                }

                if (projectPayAsYouGo && projectPayAsYouGo.id) {
                    setHasPendingPayAsYouGoSubmission(true);
                    setShowPayAsYouGoModal(true);
                } else if (!isUserRoute) {
                    setHasPendingPayAsYouGoSubmission(false);
                    setShowPayAsYouGoModal(false);
                    const result = await Swal.fire({
                        title: t("oops"),
                        text: t("noSubscriptionSaveProjectDraftPrompt"),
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
                        const submitted = await handlePostProject(null, { showSwal: false, isDraft: true, navigate: false });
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
            const submitted = await handlePostProject(null, { showSwal: false, isDraft: true, navigate: false });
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
            const locationStr = selectedLocationAddress.formattedAddress || selectedLocationAddress.address || selectedLocationAddress.area || [selectedLocationAddress.city, selectedLocationAddress.state, selectedLocationAddress.country].filter(Boolean).join(", ") || "";
            const res = await generateAIPropertyDescriptionApi({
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
        const titleForMeta = getAnyListingTitle();
        if (!titleForMeta) {
            return toast.error(t("pleaseEnterTitleFirst"));
        }
        setIsMetaDataGenerating(true);
        try {
            const res = await generateAIPropertyMetaDataApi({
                entity_type: "project",
                title: titleForMeta,
                location: selectedLocationAddress.formattedAddress,
                language_id: selectedLanguage?.id,
                city: selectedLocationAddress.city,
                state: selectedLocationAddress.state,
                country: selectedLocationAddress.country
            });
            if (res?.data) {
                if (selectedLanguage && selectedLanguage?.code !== defaultLanguage) {
                    // Non-default languages store meta in translations; the default language keeps the plain SEO fields
                    handleMultiLangChange(selectedLanguage, "metaTitle", res.data.meta_title || "");
                    handleMultiLangChange(selectedLanguage, "metaKeywords", res.data.meta_keywords || "");
                    handleMultiLangChange(selectedLanguage, "metaDescription", res.data.meta_description || "");
                } else {
                    setSeoFormData(prev => ({
                        ...prev,
                        metaTitle: res.data.meta_title || prev.metaTitle,
                        metaKeywords: res.data.meta_keywords || prev.metaKeywords,
                        metaDescription: res.data.meta_description || prev.metaDescription
                    }));
                }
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
        let navigate = true;

        if (typeof packageId === "object" && packageId !== null) {
            isDraft = packageId.isDraft ?? false;
            showSwal = packageId.showSwal ?? true;
            navigate = packageId.navigate ?? true;
            packageId = null;
        } else if (typeof options === "object" && options !== null) {
            isDraft = options.isDraft ?? false;
            showSwal = options.showSwal ?? true;
            navigate = options.navigate ?? true;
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
                if (!getAnyListingTitle()) {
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
                category_id: selectedCategory?.id,
                title: projectFormData.projectTitle,
                description: projectFormData.projectDescription,
                slug_id: projectFormData.projectSlug,
                type: projectFormData.projectType,
                is_premium: projectFormData.isPremiumProject,
                rera_number: projectFormData.reraNumber || "",

                // Location Details
                city: hasUserLocation ? selectedLocationAddress.city : "",
                state: hasUserLocation ? selectedLocationAddress.state : "",
                country: hasUserLocation ? selectedLocationAddress.country : "",
                area: hasUserLocation ? selectedLocationAddress.area : "",
                society: hasUserLocation ? selectedLocationAddress.society : "",
                pincode: hasUserLocation ? selectedLocationAddress.pincode : "",
                landmark: hasUserLocation ? selectedLocationAddress.landmark : "",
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

                // Translations
                translations: formattedTranslations,

                // Package
                ...(packageId ? { package_id: packageId } : {})
            };

            const response = await postProjectApi(data);

            if (!response?.error) {
                setIsAiDraft(false);
                bypassGuard();
                if (isDraft) {
                    toast.success(t("projectSavedAsDraft"));
                    if (navigate) {
                        push(isUserRoute ? `/user/listings?tab=projects` : `/agent/projects`);
                    }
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
                        // Smaller image and title below sm so the popup stays balanced on narrow phones
                        customClass: {
                            image: "!w-24 !h-24 sm:!w-40 sm:!h-40",
                            title: "!text-xl sm:!text-3xl",
                            htmlContainer: "!text-sm sm:!text-base",
                            confirmButton: "Swal-confirm-buttons",
                            cancelButton: "Swal-cancel-buttons",
                        },
                        confirmButtonText: t("viewProjects"),
                    });
                    push(isUserRoute ? `/user/listings?tab=projects` : `/agent/projects`);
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

    const showMethodStep = isGeminiAiEnabled(websettings);
    // Without AI there is no method choice, so the agent goes straight into the manual steps
    const effectiveMode = showMethodStep ? listingMode : "manual";
    // The preview cards carry their own borders, so the step card around them drops its frame, divider and padding to avoid a box inside a box
    const isAiMode = effectiveMode === "ai";

    const methodStep = {
        id: "method",
        title: t("listingMethod"),
        subtitle: t("aiOrManual"),
        headerTitle: t("aiMethodTitleProject"),
        headerSubtitle: t("aiMethodChooseDesc"),
    };
    const previewStep = {
        id: "preview",
        title: t("previewProject"),
        subtitle: t("reviewAndSubmit"),
        headerTitle: t("previewProject"),
        headerSubtitle: t("previewProjectDesc"),
    };
    const aiLocationStep = {
        id: "aiLocation",
        title: t("location"),
        subtitle: t("addressAndMap"),
        headerTitle: t("location"),
        headerSubtitle: t("aiLocationStepDescProject"),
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
            headerTitle: t("chooseProjectCategory"),
            headerSubtitle: t("chooseProjectCategoryDesc"),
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
        previewStep,
    ];
    const rawSteps = effectiveMode === null ? [methodStep]
        : isAiMode ? [methodStep, aiLocationStep, aiInputStep, previewStep]
        : showMethodStep ? [methodStep, ...manualSteps] : manualSteps;
    const steps = rawSteps.map((step, index) => ({ ...step, number: index + 1 }));

    const tabOrder = ["categories", "location", "projectDetails", "imagesVideo", "floorDetails", "seoSettings", "preview"];
    const currentStepId = effectiveMode === null ? "method" : activeTab;
    // Tab bodies only render once a method is chosen, so the Method screen never shows beside a stale step
    const bodyTab = effectiveMode === null ? "method" : activeTab;
    const currentStepIndex = Math.max(0, tabOrder.indexOf(activeTab));
    const currentStepInfo = steps.find((step) => step.id === currentStepId) || steps[0];
    const activeStepPosition = Math.max(0, steps.findIndex((step) => step.id === currentStepId));
    // The listing is complete enough to preview once these steps pass; SEO has no required fields
    const previewGuardOrder = ["categories", "location", "projectDetails", "imagesVideo", "floorDetails"];

    // The preview step cannot be submitted until the photo the AI path leaves out is added
    const isTitleImageMissing = activeTab === "preview" && !(Boolean(mediaFormData.titleImage));
    // The AI path starts from a location so the model does not have to guess it
    // The generate API needs numeric coordinates as well as the address parts
    const hasAiLocationPin = Boolean(selectedLocationAddress.latitude && selectedLocationAddress.longitude);
    const hasListingCountry = Boolean(listingCountry && listingCountry !== "all" && listingCountry?.id);
    const isAiLocationMissing = activeTab === "aiLocation" && (!hasListingCountry || Boolean(validateProjectSection("location", getValidationCtx())) || !hasAiLocationPin);
    const stepHint = isTitleImageMissing ? t("addTitleImageToSubmit") : isAiLocationMissing ? t("aiSetLocationToContinue") : "";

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
        const message = (!hasListingCountry && t("pleaseSelectCountry")) || validateProjectSection("location", getValidationCtx()) || (!hasAiLocationPin && t("aiLocationPinRequired"));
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
    const handleApplyAiListing = (response) => {
        const draft = mapProjectListing({
            response,
            categories,
            languages,
            defaultLanguageCode: defaultLanguage,
            slugify: generateSlug,
            basics: {
                categoryId: selectedCategory?.id,
                projectType: projectFormData.projectType
            }
        });
        if (draft.category) setSelectedCategory(draft.category);
        setProjectFormData(prev => ({ ...prev, ...draft.projectFormData }));
        setSeoFormData(prev => ({ ...prev, ...draft.seoFormData }));
        setTranslations(draft.translations);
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

    const getAiLocationParams = () => ({
        address: selectedLocationAddress.formattedAddress,
        city: selectedLocationAddress.city,
        state: selectedLocationAddress.state,
        country: selectedLocationAddress.country,
        latitude: selectedLocationAddress.latitude,
        longitude: selectedLocationAddress.longitude
    });

    // Category, project type and location are what the last generation used, so a prompt written for them goes stale once either changes
    const aiContextKey = [selectedCategory?.id, projectFormData.projectType, selectedLocationAddress.city, selectedLocationAddress.state, selectedLocationAddress.country].join("|");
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
        try {
            const response = await generateListingWithAiApi({
                entityType: "project",
                prompt,
                countryId: listingCountry !== "all" ? listingCountry?.id : "",
                categoryId: selectedCategory?.id,
                type: projectFormData.projectType,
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
            handleApplyAiListing(draft);
        } catch (error) {
            toast.error(getAiErrorMessage(error, t("aiGenerateFailed")));
            setAiScreen("input");
        }
    };

    const previewFormState = useMemo(
        () => ({ projectFormData, mediaFormData, floorFormData, categories, selectedCategory, selectedLocationAddress, seoFormData, translations }),
        [projectFormData, mediaFormData, floorFormData, categories, selectedCategory, selectedLocationAddress, seoFormData, translations]
    );

    const handleModalDone = () => {
        const ctx = getValidationCtx();
        // The details modal also hosts the category picker, so a missing category must keep it open
        const message = (editSection === "details" && validateProjectSection("categories", ctx))
            || validateProjectSection(PROJECT_SECTION_VALIDATION[editSection], ctx);
        if (message) {
            toast.error(message);
            return;
        }
        setEditSection(null);
    };

    const handleModalRemoveCategory = () => setSelectedCategory("");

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
                        {t("addProject")}
                    </h1>
                    <p className="text-xs sm:text-sm font-medium text-muted-foreground leading-relaxed sm:leading-normal">
                        {t("addProjectSubtitle")}
                    </p>
                </div>
            </div>

            {/* Main Stepper + Content Layout */}
            <div className="flex flex-col lg:flex-row gap-3 sm:gap-6 items-start">
                {/* Left Stepper Sidebar */}
                <div className="w-full lg:w-[300px] xl:w-[320px] shrink-0 bg-card rounded-2xl shadow-card border border-border p-2 sm:p-3 lg:p-3 xl:p-4 flex flex-row lg:flex-col gap-2 lg:gap-1 overflow-x-auto lg:overflow-visible no-scrollbar self-start">
                    {steps.map((step, index) => {
                        const isActive = currentStepId === step.id;
                        const isCompleted = index < activeStepPosition;
                        return (
                            <button
                                key={step.id}
                                type="button"
                                onClick={() => handleStepClick(step.id)}
                                disabled={aiScreen === "generating"}
                                className={`shrink-0 lg:w-full text-start p-2.5 sm:p-3.5 lg:p-3 xl:p-4 rounded-xl flex items-center gap-2.5 sm:gap-3.5 lg:gap-3 xl:gap-4 transition-all duration-200 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 min-w-max lg:min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isActive
                                        ? "bg-primary/10"
                                        : "bg-transparent hover:bg-muted/60"
                                    }`}
                            >
                                <div
                                    className={`w-9 h-9 sm:w-11 sm:h-11 lg:w-12 lg:h-12 rounded-full border-2 border-border flex items-center justify-center shrink-0 transition-colors ${isCompleted
                                            ? "bg-primary !border-transparent text-primary-foreground"
                                            : "bg-card text-foreground"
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
                                        className={`text-xs sm:text-sm lg:text-base font-bold leading-tight whitespace-nowrap lg:truncate ${isActive ? "text-primary" : "text-foreground"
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

                        {/* Step Body Content */}
                        <div id="listing-step-body" className="w-full flex-1 flex flex-col justify-start items-start gap-3 sm:gap-4 scroll-mt-24">
                            {effectiveMode === null && (
                                <ListingMethodStep entityType="project" manualStepCount={manualSteps.length} onChooseAi={handleChooseAi} onChooseManual={handleChooseManual} />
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
                                    isProperty={false}
                                    />
                                </div>
                            )}
                            {isAiMode && activeTab === "aiInput" && (
                                <div className={aiScreen === "input" ? "w-full" : "hidden"}>
                                    <AiInputStep
                                        entityType="project"
                                        categories={categories}
                                        isCategoriesLoading={isCategoriesLoading}
                                    hasMoreCategories={hasMoreCategories}
                                    isLoadingMoreCategories={isFetchingMore}
                                    onLoadMoreCategories={handleLoadMoreCategories}
                                        selectedCategory={selectedCategory}
                                        onSelectCategory={handleSelectAiCategory}
                                        typeValue={projectFormData.projectType}
                                        onChangeType={(value) => setProjectFormData(prev => ({ ...prev, projectType: value }))}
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
                                <ProjectListingPreview
                                    formState={previewFormState}
                                    isAi={isAiDraft}
                                    languages={languages}
                                    translations={translations}
                                    selectedLanguage={selectedLanguage}
                                    onSelectLanguage={setSelectedLanguage}
                                    onEdit={handleEditSection}
                                    onRemoveGallery={(index) => handleRemoveGalleryImages(index)}
                                    onAddGalleryFiles={(files) => setMediaFormData(prev => ({ ...prev, galleryImages: [...(prev.galleryImages || []), ...files] }))}
                                    onAddTitleFile={(file) => setMediaFormData(prev => ({ ...prev, titleImage: file }))}
                                    onAddOgFile={(file) => handleFillSeoFormData(null, "ogImage", file)}
                                />
                            )}
                            {effectiveMode === "manual" && activeTab === "categories" ? (
                                <div className="w-full bg-card rounded-2xl shadow-card border border-border flex flex-col justify-start items-start overflow-hidden">
                                    {/* Inner Header */}
                                    <div className="w-full p-3 sm:p-4 border-b border-border flex items-center gap-3 sm:gap-4">
                                        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                                            <HiOutlineSquares2X2 className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                                        </div>
                                        <div className="flex-1 flex flex-col justify-start items-start gap-1">
                                            <h3 className="text-foreground text-lg sm:text-xl font-bold leading-tight sm:leading-6">
                                                {t("projectCategory")}
                                            </h3>
                                            <p className="text-muted-foreground text-sm sm:text-base font-medium leading-5 sm:leading-6">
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
                                                        className={`h-16 w-full p-2 rounded-xl border transition-all duration-150 inline-flex items-center gap-3 sm:gap-4 text-start overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isSelected
                                                                ? "bg-primary border-primary text-primary-foreground"
                                                                : "bg-card border-border hover:border-primary/40 hover:bg-muted/50 text-foreground"
                                                            }`}
                                                    >
                                                        <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center shrink-0">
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
                                                className="border border-border hover:border-primary/50 hover:bg-muted/50 text-foreground font-medium px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm disabled:opacity-70 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                                disabled={isFetchingMore}
                                            >
                                                {isFetchingMore ? t("loading") : t("loadMore")}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="w-full">
                                    {bodyTab === "projectDetails" && (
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

                                    {bodyTab === "imagesVideo" && (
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

                                    {bodyTab === "location" && (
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

                                    {bodyTab === "floorDetails" && (
                                        <FloorDetails
                                            floorFormData={floorFormData}
                                            setFloorFormData={setFloorFormData}
                                            handleCheckRequiredFields={handleCheckRequiredFields}
                                            hideFooter={true}
                                        />
                                    )}

                                    {bodyTab === "seoSettings" && (
                                        <SEODetailsTab
                                            showLoader={showLoader || isCheckingPackage}
                                            handleSubmit={() => handleCheckRequiredFields("seoSettings", "submit")}
                                            handleSaveAsDraft={() => handlePostProject(null, { showSwal: false, isDraft: true })}
                                            handleTabChange={handleTabChange}
                                            seoFormData={seoFormData}
                                            selectedLanguage={selectedLanguage}
                                            setSelectedLanguage={setSelectedLanguage}
                                            languages={languages}
                                            translations={translations}
                                            handleMultiLangChange={handleMultiLangChange}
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
                            {!(isAiMode && activeTab !== "preview") && (
                                <button
                                    type="button"
                                    onClick={() => handlePostProject(null, { showSwal: false, isDraft: true })}
                                    disabled={showLoader || isCheckingPackage}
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
                                    <span>{t("submitProject")}</span>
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
                title={editSection ? t(PROJECT_SECTION_TITLES[editSection]) : ""}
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
                    <ProjectSectionEditor
                        section={editSection}
                        selectedCategory={selectedCategory}
                        handleRemoveCategory={handleModalRemoveCategory}
                        // The category is fixed earlier (category step or describe step), so the sheet and dialog never show or reset it
                        hideCategory
                        // Country is set on the Location step or its pills, so the details sheet never asks for it again
                        hideListingCountry
                        countries={countries}
                        onListingCountryChange={handleAiCountryChange}
                        projectFormData={projectFormData}
                        handleUpdateProjectForm={handleSheetUpdateProjectForm}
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
                        floorFormData={floorFormData}
                        setFloorFormData={setFloorFormData}
                        selectedLocationAddress={selectedLocationAddress}
                        setSelectedLocationAddress={setSelectedLocationAddress}
                        handleLocationSelect={handleLocationSelect}
                        seoFormData={seoFormData}
                        handleFillSeoFormData={handleFillSeoFormData}
                        handleGenerateAIMetaData={handleGenerateAIMetaData}
                        isMetaDataGenerating={isMetaDataGenerating}
                    />
                )}
            </EditSectionModal>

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
                open={Boolean(pendingAiCategory)}
                title={t("regenerateListingTitle")}
                description={t("changeCategoryRegenerateDescription")}
                confirmLabel={t("continue")}
                onConfirm={handleConfirmAiCategoryChange}
                onCancel={() => setPendingAiCategory(null)}
            />

            <Dialog open={showViewPlansConfirmDialog} onOpenChange={handleViewPlansDialogChange}>
                <DialogContent className="max-w-md rounded-2xl p-0 gap-0 border border-border bg-card shadow-card overflow-hidden [&>button]:hidden">
                    <DialogDescription className="sr-only">
                        {t("viewPlansBeforeLeavingProjectDescription")}
                    </DialogDescription>

                    <div className="bg-card p-4 md:p-6">
                        <DialogHeader className="flex flex-row items-center justify-between gap-4 text-start">
                            <DialogTitle className="text-base md:text-xl font-semibold text-foreground">
                                {t("viewPlansBeforeLeavingProjectTitle")}
                            </DialogTitle>
                            <DialogClose asChild>
                                <button
                                    type="button"
                                    aria-label={t("close")}
                                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground transition hover:bg-muted/80 hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <AiOutlineClose className="h-5 w-5" />
                                </button>
                            </DialogClose>
                        </DialogHeader>

                        <p className="mt-4 text-sm md:text-base text-muted-foreground">
                            {t("viewPlansBeforeLeavingProjectDescription")}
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
                onPaymentFailed={() => push(isUserRoute ? `/user/listings?tab=projects` : `/agent/projects`)}
            />
        </div>
    );
};

export default AddProject;
