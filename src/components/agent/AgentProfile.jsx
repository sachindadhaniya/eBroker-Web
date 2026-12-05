"use client";

import { useEffect, useState } from 'react';
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ImageWithPlaceholder from '../image-with-placeholder/ImageWithPlaceholder';
import { useTranslation } from '../context/TranslationContext';
import { BiSolidImageAdd } from "react-icons/bi";
import { FaUser } from "react-icons/fa";
import { TimePicker } from "@/components/ui/time-picker";
import { Plus } from 'lucide-react';
import AddStoryModal from '../stories/AddStoryModal';
import TagInput from '../reusable-components/add-property/TagInput';

import toast from 'react-hot-toast';
import { validateAllSocialMediaUrls } from '@/utils/helperFunction';
import { useSelector, useDispatch } from 'react-redux';
import { fetchAgentProfileApi, updateAgentProfileApi } from '@/api/apiRoutes';
import { updateUserProfile } from '@/redux/slices/authSlice';
import ButtonLoader from '../ui/loaders/ButtonLoader';
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { PhoneNumberUtil } from "google-libphonenumber";
import Swal from 'sweetalert2';
import { getPhoneInputConfig } from '@/utils/phoneUtils';

const phoneUtil = PhoneNumberUtil.getInstance();
const getIsoFromDialCode = (dialCode) => {
    if (!dialCode) return process.env.NEXT_PUBLIC_DEFAULT_COUNTRY?.toLowerCase() || 'us';
    try {
        return phoneUtil.getRegionCodeForCountryCode(parseInt(dialCode, 10))?.toLowerCase()
            || process.env.NEXT_PUBLIC_DEFAULT_COUNTRY?.toLowerCase() || 'us';
    } catch {
        return process.env.NEXT_PUBLIC_DEFAULT_COUNTRY?.toLowerCase() || 'us';
    }
};

const AgentProfile = () => {
    const t = useTranslation();
    const dispatch = useDispatch();

    const userData = useSelector(state => state.User?.data);
    const agentProfile = userData?.agent_profile || null;
    const webSettings = useSelector(state => state.WebSetting?.data);

    useEffect(() => {
        fetchAgentProfile();
    }, []);

    const fetchAgentProfile = async () => {
        try {
            const res = await fetchAgentProfileApi();
            if (res.data) {
                const agentProfile = res.data;
                setFormData((prev) => {
                    return {
                        ...prev,
                        firstName: agentProfile?.agent_name || '',
                        email: agentProfile?.agent_email || '',
                        phone: agentProfile?.agent_country_code && agentProfile?.agent_mobile ? `${agentProfile?.agent_country_code}${agentProfile?.agent_mobile}` : agentProfile?.agent_mobile || '',
                        about_me: agentProfile?.about_me || '',
                        socialMediaLinks: agentProfile?.social_media_links || [],
                        banner: agentProfile?.agent_banner || agentProfile?.banner || '',
                        bannerPreview: agentProfile?.agent_banner || agentProfile?.banner || '',
                        profile: agentProfile?.agent_profile_photo || '',
                        profilePreview: agentProfile?.agent_profile_photo || '',
                        serviceAreas: Array.isArray(agentProfile?.service_areas) ? agentProfile.service_areas.join(', ') : (agentProfile?.service_areas || ''),
                        languagesSpoken: Array.isArray(agentProfile?.languages_spoken) ? agentProfile.languages_spoken.join(', ') : (agentProfile?.languages_spoken || ''),
                        yearsOfExperience: agentProfile?.years_of_experience ?? '',
                        workingHoursStart: agentProfile?.working_hours_start || '',
                        workingHoursEnd: agentProfile?.working_hours_end || ''
                    }
                });
                if (agentProfile?.agent_country_code) {
                    setPhoneCountry(getIsoFromDialCode(agentProfile.agent_country_code));
                }
            }
        } catch (error) {
            console.error("Error fetching user data:", error);
        }
    };
    const [phoneCountry, setPhoneCountry] = useState(() => getIsoFromDialCode(agentProfile?.agent_country_code));
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [activeTab, setActiveTab] = useState('personal');
    const [isAddStoryOpen, setIsAddStoryOpen] = useState(false);


    // Initialize with userData directly in state definition
    const [formData, setFormData] = useState({
        firstName: agentProfile?.agent_name || '',
        email: agentProfile?.email || '',
        phone: agentProfile?.agent_country_code && agentProfile?.mobile ? `${agentProfile?.agent_country_code}${agentProfile?.mobile}` : agentProfile?.mobile || '',
        countryCode: agentProfile?.agent_country_code || '',
        address: agentProfile?.agent_address || '',
        about_me: agentProfile?.about_me || '',
        socialMediaLinks: agentProfile?.social_media_links || [],
        banner: agentProfile?.agent_banner || agentProfile?.banner || '',
        bannerPreview: agentProfile?.agent_banner || agentProfile?.banner || '',
        profile: agentProfile?.agent_profile_photo || '',
        profilePreview: agentProfile?.agent_profile_photo || '',
        serviceAreas: Array.isArray(agentProfile?.service_areas) ? agentProfile.service_areas.join(', ') : (agentProfile?.service_areas || ''),
        languagesSpoken: Array.isArray(agentProfile?.languages_spoken) ? agentProfile.languages_spoken.join(', ') : (agentProfile?.languages_spoken || ''),
        yearsOfExperience: agentProfile?.years_of_experience ?? '',
        workingHoursStart: agentProfile?.working_hours_start || '',
        workingHoursEnd: agentProfile?.working_hours_end || '',
    });

    // Derive the preview src from formData.profilePreview (single source of truth)
    // - googleusercontent.com URL  → displayed as-is, skipped in API payload
    // - File object selected        → object URL used for preview, File sent to API
    // - any other string URL        → displayed as-is, skipped in API payload (already on server)

    // Handle input changes
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Update the url for a single social media link by its id
    const handleSocialLinkChange = (id, url) => {
        setFormData(prev => ({
            ...prev,
            socialMediaLinks: prev.socialMediaLinks.map(link =>
                link.id === id ? { ...link, url } : link
            )
        }));
    };

    // Handle image upload — store the File in `profile`, object URL in `profilePreview`
    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const objectUrl = URL.createObjectURL(file);
            setFormData(prev => ({
                ...prev,
                profile: file,
                profilePreview: objectUrl
            }));
        }
    };

    const handleBannerUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const objectUrl = URL.createObjectURL(file);
            setFormData(prev => ({
                ...prev,
                banner: file,
                bannerPreview: objectUrl
            }));
        }
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e?.preventDefault();
        setIsSubmitting(true);

        if (webSettings?.demo_mode && userData?.is_demo_user) {
            Swal.fire({
                title: t("oops"),
                text: t("notAllowdDemo"),
                icon: "warning",
                showCancelButton: false,
                customClass: {
                    confirmButton: 'Swal-confirm-buttons',
                    cancelButton: "Swal-cancel-buttons"
                },
                confirmButtonText: t("ok"),
            });
            setIsSubmitting(false);
            return false;
        }


        // Only require a profile image if we don't already have one
        if (!formData.profilePreview) {
            toast.error(t("profilePictureRequired"));
            setIsSubmitting(false);
            return;
        }
        if (!formData.phone) {
            toast.error(t("phoneNumberIsRequired"));
            setIsSubmitting(false);
            return;
        }
        if (!formData.about_me?.trim()) {
            toast.error(`${t("aboutMe")} ${t("isRequired")}`);
            setIsSubmitting(false);
            return;
        }

        // Validate social media URLs before submission
        // const socialMediaValidation = validateAllSocialMediaUrls(formData.socialMediaLinks);
        // if (!socialMediaValidation.isValid) {
        //     toast.error(t("invalidSocialMediaUrl"));
        //     setIsSubmitting(false);
        //     return;
        // }

        // Remove any non-digit characters from the country code
        const countryCodeDigitsOnly = formData?.countryCode?.replace(/\D/g, "");

        // Check if the entered number starts with the selected country code
        const startsWithCountryCode = formData?.phone?.startsWith(countryCodeDigitsOnly);

        // If the number starts with the country code, remove it
        const formattedNumber = startsWithCountryCode
            ? formData.phone.substring(countryCodeDigitsOnly.length)
            : formData.phone;

        // Create the full phone number with country code for validation
        const rawPhoneNumber = `+${formData?.countryCode}${formattedNumber}`;

        let phone, isValidPhoneNumber;
        try {
            phone = phoneUtil?.parseAndKeepRawInput(rawPhoneNumber, "ZZ");
            isValidPhoneNumber = phoneUtil.isValidNumber(phone);

            if (!isValidPhoneNumber) {
                toast.error(t("invalidPhoneNumber"));
                setIsSubmitting(false);
                return;
            }
        } catch (error) {
            if (error?.message.includes("Invalid country calling code")) {
                // Handle specific error for invalid phone number format
                console.error("Invalid phone number format:", error);
                toast.error(t("invalidCountryCode"));
                setIsSubmitting(false);
                return;
            }
            toast.error(t("invalidPhoneNumberFormat"));
            setIsSubmitting(false);
            return;

        }
        const countryCode = phone.getCountryCode();
        const phonenum = phone.getNationalNumber().toString();
        // Build payload — only include agent_profile_photo when the user selected a new File.
        // If profile is still a URL string (googleusercontent.com or any other server URL)
        // we skip it entirely so the server keeps the existing photo.
        const isNewFile = formData.profile instanceof File;
        const isNewBannerFile = formData.banner instanceof File;
        const payload = {
            ...(isNewFile ? { agent_profile_photo: formData.profile } : {}),
            ...(isNewBannerFile ? { agent_banner: formData.banner } : {}),
            agent_name: formData.firstName,
            agent_email: formData.email,
            country_code: `+${countryCode}`,
            agent_mobile: phonenum,
            agent_address: formData.address,
            about_me: formData.about_me,
            social_media_links: formData.socialMediaLinks.map(({ id, url }) => ({ id, url: url || '' })),
            agent_country_code: formData.countryCode ? formData?.countryCode?.replace(/\D/g, "") : "",
            service_areas: formData.serviceAreas,
            languages_spoken: formData.languagesSpoken,
            years_of_experience: formData.yearsOfExperience,
            working_hours_start: formData.workingHoursStart,
            working_hours_end: formData.workingHoursEnd,
        };

        try {
            const res = await updateAgentProfileApi({ ...payload });

            // Update Redux store with the new profile data
            if (res.data) {
                // Use the fresh URL returned by the server (or keep the existing preview)
                const updatedPhotoUrl = res.data.agent_profile_photo || formData.profilePreview;
                const updatedBannerUrl = res.data.agent_banner || formData.bannerPreview;
                const data = {
                    ...userData,
                    agent_profile: {
                        ...payload,
                        agent_profile_photo: updatedPhotoUrl,
                        agent_banner: updatedBannerUrl,
                    }
                };
                // Sync profilePreview with the server-returned URL after a successful update
                setFormData(prev => ({
                    ...prev,
                    profile: updatedPhotoUrl,
                    profilePreview: updatedPhotoUrl,
                    banner: updatedBannerUrl,
                    bannerPreview: updatedBannerUrl
                }));
                dispatch(updateUserProfile({
                    data: data
                }));
            }
            toast.success(t("profileUpdatedSuccessfully"));
        } catch (error) {
            console.error(error);

            toast.error(error.message || t("profileUpdateFailed"));
        } finally {
            setIsSubmitting(false);
        }
    };

    // Required field label component
    const RequiredLabel = ({ children, required = true }) => (
        <p className="text-sm mb-2 flex items-center gap-1">
            {children}
            {
                required ?
                    <span className="text-destructive">*</span> : null
            }
        </p>
    );

    const handlePhoneNumberChange = (value, data) => {
        setFormData({
            ...formData,
            phone: value,
            countryCode: data?.dialCode,
        });
        if (data?.countryCode) setPhoneCountry(data.countryCode);
    };

    const phoneConfig = getPhoneInputConfig(phoneCountry);

    return (
        <form onSubmit={handleSubmit} className="w-full max-w-full space-y-2 sm:space-y-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 bg-card border border-border rounded-2xl shadow-card p-3 sm:p-4 mb-4 sm:mb-6">
                    <h1 className="text-xl sm:text-2xl font-semibold text-foreground">{t("myProfile")}</h1>
                    <TabsList className="bg-muted border border-border p-1 gap-2 h-auto w-full sm:w-fit rounded-xl">
                        <TabsTrigger
                            value="personal"
                            className="flex-1 sm:flex-none data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-xl px-4 py-2 text-sm sm:text-base font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t("personal")}
                        </TabsTrigger>
                        <TabsTrigger
                            value="business"
                            className="flex-1 sm:flex-none data-[state=active]:bg-primary data-[state=active]:text-primary-foreground rounded-xl px-4 py-2 text-sm sm:text-base font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t("business")}
                        </TabsTrigger>
                    </TabsList>
                </div>

            <TabsContent value="personal" className="mt-0 space-y-4 sm:space-y-6">
            {/* Business Media Section */}
            <div className="bg-card border border-border rounded-2xl shadow-card mb-4 sm:mb-6">
                <h2 className="text-sm sm:text-lg font-bold text-foreground p-2 md:p-4 lg:p-6 border-b border-border">{t("businessMedia")}</h2>
                <div className="p-4 sm:p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-[291px_1fr] gap-4 sm:gap-6 items-end">
                        {/* Cover Picture Upload */}
                        <div>
                            <RequiredLabel required={false}>{t("coverPicture")}</RequiredLabel>
                            <div
                                className={`relative overflow-hidden h-[149px] w-full rounded-xl bg-muted border-2 border-dashed ${formData.bannerPreview ? "border-none" : "border-border"} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all duration-200`}
                                tabIndex="0"
                                role="button"
                                aria-label={t("coverPicture")}
                                onKeyDown={(e) => e.key === 'Enter' && document.getElementById('bannerImage').click()}
                            >
                                {formData.bannerPreview ? (
                                    <ImageWithPlaceholder
                                        src={formData.bannerPreview}
                                        alt={t("coverPicture")}
                                        className="h-full w-full object-cover"
                                        loading="lazy"
                                    />
                                ) : (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center px-4">
                                        <div className="bg-card rounded-xl p-3 shadow-md">
                                            <BiSolidImageAdd size={24} className="text-muted-foreground" />
                                        </div>
                                        <p className="font-bold text-sm text-foreground">{t("dragOrUploadCoverPhoto")}</p>
                                        <p className="text-xs text-muted-foreground">{t("pngJpgUpTo2mb")}</p>
                                    </div>
                                )}
                                <div
                                    className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer"
                                    onClick={() => document.getElementById('bannerImage').click()}
                                >
                                    <BiSolidImageAdd size={24} className="text-white" />
                                </div>
                            </div>
                            <input
                                id="bannerImage"
                                name="bannerImage"
                                type="file"
                                accept="image/*"
                                onChange={handleBannerUpload}
                                className="absolute opacity-0 w-0 h-0"
                            />
                        </div>

                        {/* Profile Picture Panel */}
                        <div>
                            <RequiredLabel>{t("profilePicture")}</RequiredLabel>
                            <div className="border border-border rounded-xl p-4 flex items-center gap-4">
                                <div className="relative shrink-0">
                                    <div className="relative h-[72px] w-[72px] overflow-hidden rounded-xl bg-muted">
                                        {formData.profilePreview ? (
                                            <ImageWithPlaceholder
                                                src={formData.profilePreview}
                                                alt="Profile"
                                                className="h-full w-full object-cover"
                                                loading="lazy"
                                            />
                                        ) : (
                                            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                                                <FaUser size={26} />
                                            </div>
                                        )}
                                    </div>
                                    {/* Add Story Plus Icon at the bottom center of the outline */}
                                    <button
                                        type="button"
                                        onClick={() => setIsAddStoryOpen(true)}
                                        title={t("addStory") || "Add Story"}
                                        className="absolute bottom-0 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 translate-y-1/2 w-6 h-6 rounded-full bg-primary text-primary-foreground border-2 border-card flex items-center justify-center shadow-md hover:scale-110 active:scale-95 transition-all z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-bold text-sm truncate text-foreground">{formData.firstName}</p>
                                    <p className="text-destructive text-xs mt-1">{t("profilePictureNote")}</p>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="h-10 px-4 mt-3 bg-muted text-foreground border border-border rounded-xl text-sm font-normal hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        onClick={() => document.getElementById('profileImage').click()}
                                    >
                                        <span className="flex items-center gap-2">
                                            <BiSolidImageAdd size={18} />
                                            {t("changeProfile")}
                                        </span>
                                    </Button>
                                    <input
                                        id="profileImage"
                                        name="profileImage"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                        className="absolute opacity-0 w-0 h-0"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 items-stretch">
                {/* Basic Information Section */}
                <div className="bg-card border border-border rounded-2xl shadow-card flex flex-col h-full">
                    <h2 className="text-sm sm:text-base lg:text-lg font-bold text-foreground p-4 sm:p-6 border-b border-border">{t("basicInformation")}</h2>

                    {/* Form Fields */}
                    <div className="grid grid-cols-1 gap-4 flex-1 p-4 sm:p-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <RequiredLabel>{t("fullName")}</RequiredLabel>
                                <Input
                                    name="firstName"
                                    value={formData.firstName}
                                    onChange={handleInputChange}
                                    placeholder={t("enterFirstName")}
                                    className="h-10 sm:h-12 bg-muted border border-input rounded-xl text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all duration-200"
                                    required
                                />
                            </div>
                            <div>
                                <RequiredLabel>{t("email")}</RequiredLabel>
                                <Input
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    disabled={userData?.logintype != "1"}
                                    placeholder={t("enterEmail")}
                                    className="h-10 sm:h-12 bg-muted border border-input rounded-xl text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-70"
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className=''>
                                <RequiredLabel>{t("phoneNumber")}</RequiredLabel>
                                <div className="mobile-number">
                                    <PhoneInput
                                        country={process.env.NEXT_PUBLIC_DEFAULT_COUNTRY?.toLowerCase()}
                                        enableAreaCodes={true}
                                        inputProps={{
                                            name: 'phone',
                                            id: 'phone',
                                            required: true,
                                            autoFocus: false,
                                            maxLength: phoneConfig.maxLength,
                                        }}
                                        enableLongNumbers={phoneConfig.enableLongNumbers}
                                        enableSearch={true}
                                        searchPlaceholder={t("search")}
                                        value={formData?.phone}
                                        onChange={handlePhoneNumberChange}
                                        containerClass="w-full"
                                        inputClass="!bg-muted !text-foreground !w-full !rounded-xl !h-11 !border !border-input"
                                        dropdownClass="!bg-card !text-foreground"
                                        buttonClass="!bg-muted !w-10 h-11 !rounded-s-xl !border-input"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col flex-1">
                            <RequiredLabel>{t("address")}</RequiredLabel>
                            <Textarea
                                name="address"
                                value={formData.address}
                                onChange={handleInputChange}
                                placeholder={t("enterYourAddress")}
                                className="min-h-[100px] sm:min-h-[120px] flex-1 bg-muted border border-input rounded-xl text-foreground placeholder:text-muted-foreground resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all duration-200"
                                required
                            />
                        </div>
                    </div>
                </div>

                {/* About Section */}
                <div className="bg-card border border-border rounded-2xl shadow-card flex flex-col h-full">
                    <h2 className="text-sm sm:text-base lg:text-lg font-bold text-foreground p-4 sm:p-6 border-b border-border">{t("about")}</h2>
                    <div className="flex flex-col flex-1 p-4 sm:p-6">
                        <RequiredLabel>{t("aboutMe")}</RequiredLabel>
                        <Textarea
                            id="about_me"
                            name="about_me"
                            value={formData.about_me}
                            onChange={handleInputChange}
                            placeholder={t("enterAboutMe")}
                            className="min-h-[250px] flex-1 bg-muted border border-input rounded-xl text-foreground placeholder:text-muted-foreground resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all duration-200"
                            required
                        />
                    </div>
                </div>
            </div>
            </TabsContent>

            <TabsContent value="business" className="mt-0 space-y-4 sm:space-y-6">
            {/* Basic Information Section */}
            <div className="bg-card border border-border rounded-2xl p-4 sm:p-6 shadow-card mb-6">
                <h2 className="text-base sm:text-lg font-bold text-foreground mb-4 sm:mb-6 border-b border-border pb-2">{t("basicInformation")}</h2>
                <div className="grid grid-cols-1 gap-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <RequiredLabel required={false}>{t("serviceAreas")}</RequiredLabel>
                            <TagInput
                                tags={formData.serviceAreas ? formData.serviceAreas.split(',').map(v => v.trim()).filter(Boolean) : []}
                                setTags={(newTags) => setFormData(prev => ({ ...prev, serviceAreas: newTags.join(', ') }))}
                                placeholder={t("enterServiceAreas")}
                            />
                        </div>
                        <div>
                            <RequiredLabel required={false}>{t("languagesSpoken")}</RequiredLabel>
                            <TagInput
                                tags={formData.languagesSpoken ? formData.languagesSpoken.split(',').map(v => v.trim()).filter(Boolean) : []}
                                setTags={(newTags) => setFormData(prev => ({ ...prev, languagesSpoken: newTags.join(', ') }))}
                                placeholder={t("enterLanguagesSpoken")}
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <RequiredLabel required={false}>{t("yearsOfExperience")}</RequiredLabel>
                            <Input
                                name="yearsOfExperience"
                                type="number"
                                min="0"
                                value={formData.yearsOfExperience}
                                onChange={handleInputChange}
                                placeholder={t("enterYearsOfExperience")}
                                className="h-10 sm:h-12 bg-muted border border-input rounded-xl text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all duration-200"
                            />
                        </div>
                        <div>
                            <RequiredLabel required={false}>{t("workingHoursOptional")}</RequiredLabel>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <TimePicker
                                    value={formData.workingHoursStart}
                                    onChange={(value) => setFormData(prev => ({ ...prev, workingHoursStart: value }))}
                                    placeholder={t("startTime")}
                                    aria-label={t("startTime")}
                                    className="h-10 sm:h-12 px-3 bg-muted border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all duration-200"
                                />
                                <TimePicker
                                    value={formData.workingHoursEnd}
                                    onChange={(value) => setFormData(prev => ({ ...prev, workingHoursEnd: value }))}
                                    placeholder={t("endTime")}
                                    aria-label={t("endTime")}
                                    className="h-10 sm:h-12 px-3 bg-muted border border-input rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all duration-200"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Social Media Section */}
            <div className="bg-card border border-border rounded-2xl p-4 sm:p-6 shadow-card mb-6">
                <h2 className="text-base sm:text-lg font-bold text-foreground mb-4 sm:mb-6 border-b border-border pb-2">{t("socialMedia")}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {formData.socialMediaLinks.map((link) => (
                        <div key={link.id}>
                            <p className="text-sm mb-2 flex items-center gap-2 text-foreground">
                                {link.icon && (
                                    <ImageWithPlaceholder src={link.icon} alt={link.name} className="w-4 h-4" />
                                )}
                                {link.name}
                            </p>
                            <Input
                                name={`social_link_${link.id}`}
                                value={link.url || ''}
                                onChange={(e) => handleSocialLinkChange(link.id, e.target.value)}
                                placeholder={`${t("enter")} ${link.name} ${t("url")}`}
                                className="h-10 sm:h-12 bg-muted border border-input rounded-xl text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all duration-200"
                            />
                        </div>
                    ))}
                </div>
            </div>
            </TabsContent>

            {/* Update Profile Button */}
            <div className="flex justify-center sm:justify-end mt-4 sm:mt-6">
                <Button
                    type="submit"
                    className="h-10 sm:h-12 w-full sm:w-auto px-4 sm:px-8 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <div className='flex items-center gap-2'>
                            <ButtonLoader />
                            {t("updating")}
                        </div>
                    ) : (
                        t("updateProfile")
                    )}
                </Button>
            </div>
            </Tabs>

            {/* Add Story Modal */}
            {isAddStoryOpen && (
                <AddStoryModal
                    isOpen={isAddStoryOpen}
                    onClose={() => setIsAddStoryOpen(false)}
                />
            )}
        </form>
    );
};

export default AgentProfile;
