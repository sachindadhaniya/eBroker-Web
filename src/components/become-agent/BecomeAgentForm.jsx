import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { applyAgentVerificationApi, getAgentVerificationFormApi, getUserProfileApi, getVerificationFormValuesApi } from '@/api/apiRoutes';
import DynamicFormStep from './DynamicFormStep';
import BecomeAgentHeader from './BecomeAgentHeader';
import dynamic from 'next/dynamic';
import { FiCheck, FiArrowLeft, FiArrowRight, FiLock } from 'react-icons/fi';
const LoginModal = dynamic(() => import('../modal/LoginModal'), { ssr: false });
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/router';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useTranslation } from '../context/TranslationContext';
import { updateUserProfile } from '@/redux/slices/authSlice';
import { useDispatch, useSelector } from 'react-redux';
import { MdInfo } from 'react-icons/md';
import { trackEvent } from '@/utils/analytics';

const BecomeAgentForm = () => {
    const t = useTranslation();
    const router = useRouter();
    const dispatch = useDispatch();
    const { lang } = router?.query;
    const userData = useSelector((state) => state.User?.data)
    const isAgentFormRejected = userData?.become_agent_status === "rejected";
    const isAgentFormPending = userData?.become_agent_status === "pending";
    const isAgentFormApproved = userData?.become_agent_status === "approved";
    const langParam = typeof lang === 'string' ? `?lang=${lang}` : '';
    const [showLogin, setShowLogin] = useState(false);

    const [formData, setFormData] = useState({});
    const [errors, setErrors] = useState({});
    const [stepIndex, setStepIndex] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    // Skips the stale-status toast/redirect below when redux user data refreshes right after this form's own submit, avoiding duplicate toasts for the same status transition
    const justSubmittedRef = useRef(false);
    const startedTrackedRef = useRef(false);

    // Fetch form fields from the API using TanStack Query
    const formQuery = useQuery({
        queryKey: ['agentVerificationForm', 'become_agent'],
        queryFn: async () => {
            const response = await getAgentVerificationFormApi({ form_type: 'become_agent' });
            return response?.data || [];
        },
    });
    const agentVerificationFormValuesQuery = useQuery({
        queryKey: ['agentVerificationFormValues', 'become_agent'],
        queryFn: async () => {
            const response = await getVerificationFormValuesApi({ form_type: 'become_agent' });
            return response?.data || {};
        },
    });

    const [isDataLoaded, setIsDataLoaded] = useState(false);

    useEffect(() => {
        if (!router?.isReady) return;
        if (justSubmittedRef.current) return;
        if (isAgentFormApproved) {
            toast.success(t("agentFormApprovedMessage"), {
                icon: <MdInfo className='primarycolor size-6 flex-shrink-0' />
            });
            router?.push(`/?lang=${lang}`);
            return;
        } else if (isAgentFormPending) {
            toast.error(t("agentFormPendingMessage"), {
                icon: <MdInfo className='primarycolor size-6 flex-shrink-0' />
            });
            router?.push(`/?lang=${lang}`);
        }
    }, [isAgentFormPending, isAgentFormApproved, lang]);



    // Transform API response into steps grouped by sections. is_default only marks which
    // section admin pre-seeds — every section returned by the API renders as its own step.
    const steps = useMemo(() => {
        if (!formQuery.data || !Array.isArray(formQuery.data)) return [];

        const sections = [...formQuery.data].sort((a, b) => (a.sequence ?? 0) - (b.sequence ?? 0));

        return sections.map((section, idx) => {
            const fields = Array.isArray(section.agent_verification_forms)
                ? section.agent_verification_forms.map(field => ({
                    id: field.id,
                    // Field ids/names can repeat across sections, so every field's form-state
                    // key is namespaced by its section to avoid cross-step value collisions.
                    // social_link fields carry a platform id (1=Facebook, 2=Twitter, ...) that
                    // can coincide with a regular field's id in the same section, so they get
                    // their own namespace to avoid overwriting each other's form state.
                    formKey: field.field_type === 'social_link'
                        ? `${section.id}_social_${field.id}`
                        : `${section.id}_${field.id}`,
                    name: field.name,
                    label: field.translated_name || field.name,
                    type: field.field_type || 'text',
                    placeholder: field.placeholder || `Enter ${field.translated_name || field.name}`,
                    help_text: field.help_text || null,
                    default_value: field.default_value ?? '',
                    field_width: field.field_width || 'full',
                    validation_rules: field.validation_rules || null,
                    conditional_logic: field.conditional_logic || null,
                    required: field.is_required === 1 || field.is_required === true || field.required === 1 || field.required === true,
                    icon: field.icon,
                    form_fields_values: field.form_fields_values || [],
                }))
                : [];

            return {
                id: `step${section.id || idx + 1}`,
                title: section.translated_name || section.name || `Step ${idx + 1}`,
                fields: fields,
            };
        });
    }, [formQuery.data]);

    useEffect(() => {
        if (steps.length > 0 && !startedTrackedRef.current) {
            startedTrackedRef.current = true;
            trackEvent('become_agent_started');
        }
    }, [steps]);

    // Prefill saved answers once both the field definitions (steps) and the saved
    // values have loaded — values are keyed by field id, so we look them up per
    // field across every step and store them under that field's namespaced formKey.
    useEffect(() => {
        if (isDataLoaded || !agentVerificationFormValuesQuery.data?.values || steps.length === 0) return;

        const valuesById = {};
        agentVerificationFormValuesQuery.data.values.forEach(item => {
            const id = item.verify_form?.id ?? item.agent_verification_form_id;
            if (id != null) valuesById[id] = item.value;
        });

        // Social link fields reuse the same small numeric ids as unrelated dynamic
        // fields (both start at 1), so their saved urls must come from the separate
        // social_media_links array instead of the generic values map above.
        const socialUrlById = {};
        (agentVerificationFormValuesQuery.data.social_media_links || []).forEach(item => {
            if (item?.id != null && item?.url) socialUrlById[item.id] = item.url;
        });

        const initialData = {};
        steps.forEach(step => {
            step.fields.forEach(field => {
                if (field.type === 'social_link') {
                    if (Object.prototype.hasOwnProperty.call(socialUrlById, field.id)) {
                        initialData[field.formKey] = socialUrlById[field.id];
                    }
                } else if (Object.prototype.hasOwnProperty.call(valuesById, field.id)) {
                    initialData[field.formKey] = valuesById[field.id];
                }
            });
        });
        setFormData(initialData);
        setIsDataLoaded(true);
    }, [agentVerificationFormValuesQuery.data, steps, isDataLoaded]);

    const isLastStep = stepIndex === steps.length - 1;

    const getFieldValue = (field) => {
        const value = formData[field.formKey];

        if (field.type === 'checkbox' || field.type === 'chips') {
            return Array.isArray(value) ? value.join(',') : '';
        }

        if (field.type === 'file') {
            return value instanceof File ? value : value || '';
        }

        return value ?? '';
    };

    // Validate a list of fields and return an errors map { fieldName: errorMessage }
    const buildErrors = (fields) => {
        const newErrors = {};
        for (const field of fields) {
            if (!field.required) continue;
            if (field.type === 'checkbox' || field.type === 'chips') {
                const rawValue = formData[field.formKey];
                if (!Array.isArray(rawValue) || rawValue.length === 0) {
                    newErrors[field.formKey] = `${field.label} ${t("isRequired")}`;
                }
            } else if (field.type === 'file') {
                const value = getFieldValue(field);
                if (!value) {
                    newErrors[field.formKey] = `${field.label} ${t("isRequired")}`;
                }
            } else if (field.type === 'toggle') {
                // toggles are boolean – skip required check
            } else {
                const value = getFieldValue(field);
                if (value === '' || value === null || value === undefined) {
                    newErrors[field.formKey] = `${field.label} ${t("isRequired")}`;
                }
            }
        }
        return newErrors;
    };

    // Validate only the currently visible step; show errors inline + one toast
    const validateCurrentStep = () => {
        const currentFields = steps[stepIndex]?.fields || [];
        const stepErrors = buildErrors(currentFields);
        setErrors(stepErrors);
        if (Object.keys(stepErrors).length > 0) {
            toast.error(t("allFieldsRequired"));
            return false;
        }
        return true;
    };

    // Full validation across all steps (used before final submit)
    const validateAllSteps = () => {
        const allErrors = {};
        for (const step of steps) {
            Object.assign(allErrors, buildErrors(step.fields));
        }
        setErrors(allErrors);
        if (Object.keys(allErrors).length > 0) {
            toast.error(t("allFieldsRequired"));
            return false;
        }
        return true;
    };

    const handleSubmit = async () => {

        if (!validateAllSteps()) {
            return;
        }

        const allFields = steps.flatMap((step) => step.fields);

        const formFields = allFields
            .filter((field) => field.type !== 'social_link')
            .map((field) => ({ id: field.id, value: getFieldValue(field) }))
            .filter(({ value }) => value !== '' && value !== null && value !== undefined);

        const socialMediaLinks = allFields
            .filter((field) => field.type === 'social_link')
            .map((field) => ({ id: field.id, url: getFieldValue(field) }))
            .filter(({ url }) => url !== '' && url !== null && url !== undefined);

        setIsSubmitting(true);

        try {
            const response = await applyAgentVerificationApi({
                form_type: 'become_agent',
                form_fields: formFields,
                social_media_links: socialMediaLinks,
            });

            if (!response?.error) {
                justSubmittedRef.current = true;
                toast.success(t(response?.message || "success"));
                trackEvent('become_agent_submitted', {}, { clarity: true });
                fetchUserData()
                router.push(`/agent/dashboard?lang=${lang || 'en'}`);
                return;
            }

            toast.error(t(response?.message || "errorOccurred"));
        } catch (error) {
            console.error("Submission error:", error);
            toast.error(t(error?.message || "errorOccurred"));
        } finally {
            setIsSubmitting(false);
        }
    };

    const fetchUserData = async () => {
        try {
            const res = await getUserProfileApi();
            if (res.data) {
                // Update Redux store with the fetched user data
                dispatch(updateUserProfile({
                    data: res.data
                }));
            }
        } catch (error) {
            console.error("Error fetching user data:", error);
        }
    };


    // Clear an individual field error once the user starts typing / selecting
    const clearError = (name) => {
        if (errors[name]) {
            setErrors(prev => {
                const next = { ...prev };
                delete next[name];
                return next;
            });
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        clearError(name);
    };

    const handlePhoneChange = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));
        clearError(name);
    };

    const handleArrayChange = (name, values) => {
        setFormData(prev => ({ ...prev, [name]: values }));
        clearError(name);
    };

    const handleFileChange = (e) => {
        const { name, files } = e.target;
        if (files && files.length > 0) {
            setFormData(prev => ({ ...prev, [name]: files[0] }));
            clearError(name);
        } else if (files && files.length === 0) {
            setFormData(prev => ({ ...prev, [name]: null }));
        }
    };

    const handleToggleChange = (e) => {
        const { name, checked, type, value } = e.target;
        if (type === 'checkbox' && value) {
            // Array-based checkbox from API
            setFormData((prevData) => {
                const existingValues = prevData[name] || [];
                const next = checked
                    ? [...existingValues, value]
                    : existingValues.filter((v) => v !== value);
                // Clear error as soon as at least one option is selected
                if (next.length > 0) clearError(name);
                return { ...prevData, [name]: next };
            });
        } else {
            // Simple boolean toggle
            setFormData(prev => ({ ...prev, [name]: checked }));
            clearError(name);
        }
    };

    const handleNext = () => {
        if (!validateCurrentStep()) return;
        if (!isLastStep) {
            setErrors({});
            setStepIndex(prev => prev + 1);
        } else {
            handleSubmit();
        }
    };

    const handlePrev = () => {
        if (stepIndex > 0) {
            setErrors({});
            setStepIndex(prev => prev - 1);
        }
    };

    // Loading state
    if (formQuery.isLoading) {
        return (
            <div className="mx-auto bg-background min-h-screen">
                <BecomeAgentHeader />
                <div className="container py-16 px-4 ">
                    <div className="flex items-center justify-between w-full pb-16">
                        <Skeleton className="h-8 w-40" />
                        <Skeleton className="h-0.5 flex-grow mx-4" />
                        <Skeleton className="h-8 w-40" />
                        <Skeleton className="h-0.5 flex-grow mx-4" />
                        <Skeleton className="h-8 w-40" />
                    </div>
                    <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
                        <Skeleton className="h-16 rounded-t-xl" />
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Skeleton className="h-14 rounded-lg" />
                            <Skeleton className="h-14 rounded-lg" />
                            <Skeleton className="h-14 rounded-lg" />
                            <Skeleton className="h-14 rounded-lg" />
                            <Skeleton className="h-32 rounded-lg col-span-2" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // Error state
    if (formQuery.isError) {
        return (
            <div className="mx-auto bg-background min-h-screen">
                <BecomeAgentHeader />
                <div className="container py-16 px-4 ">
                    <div className="bg-destructive/10 border border-destructive/30 rounded-2xl p-6 text-center shadow-card">
                        <p className="text-destructive font-medium">{t("failedToLoadForm")}</p>
                        <button
                            onClick={() => formQuery.refetch()}
                            className="mt-4 px-6 py-2.5 bg-primary text-primary-foreground rounded-xl hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t("retry")}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // No steps available
    if (steps.length === 0) {
        return (
            <div className="mx-auto bg-background min-h-screen">
                <BecomeAgentHeader />
                <div className="container py-16 px-4 ">
                    <div className="bg-card border border-border rounded-2xl p-6 text-center shadow-card">
                        <p className="leadColor font-medium">{t("noFormFieldsAvailable")}</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto bg-background min-h-screen">

            <BecomeAgentHeader />

            <div className="container py-8 xl:py-16 px-4 ">
                {/* Stepper Header */}
                <div className="flex flex-col gap-2 md:flex-row md:gap-0 items-center justify-between w-full pb-10 md:pb-16 relative">
                    <div className="flex-grow h-0.5 bg-border mx-2 md:mx-4" />
                    {steps.map((step, idx) => (
                        <React.Fragment key={step.id}>

                            <div className="flex items-center gap-2 px-1 md:px-4">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-md font-bold transition-colors ${stepIndex === idx
                                    ? ' brandColor'
                                    : stepIndex > idx
                                        ? 'primaryBg text-white'
                                        : 'leadColor'
                                    }`}>
                                    {stepIndex > idx ? <FiCheck className="w-4 h-4" /> : `0${idx + 1}.`}
                                </div>
                                <div>
                                    <span className={`text-md font-bold ${stepIndex >= idx ? 'text-foreground' : 'text-muted-foreground'}`}>
                                        {step.title}
                                    </span>
                                </div>
                            </div>
                            {idx < steps.length - 1 && <div className="flex-grow h-0.5 bg-border mx-4" />}
                        </React.Fragment>
                    ))}
                    <div className="flex-grow h-0.5 bg-border mx-4" />
                </div>

                {/* Form Wrapper */}
                <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
                    <div className="p-6 border-b border-border bg-muted/40">
                        <h3 className="text-lg font-bold text-foreground">{steps[stepIndex].title}</h3>
                    </div>

                    <DynamicFormStep
                        stepData={steps[stepIndex]}
                        formData={formData}
                        errors={errors}
                        handleInputChange={handleInputChange}
                        handlePhoneChange={handlePhoneChange}
                        handleFileChange={handleFileChange}
                        handleToggleChange={handleToggleChange}
                        handleArrayChange={handleArrayChange}
                    />

                    {isLastStep && (
                        <div className="px-6 pb-6">
                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    id="terms_accepted"
                                    name="termsAccepted"
                                    className="hidden"
                                    checked={!!formData.termsAccepted}
                                    onChange={(e) => setFormData(prev => ({ ...prev, termsAccepted: e.target.checked }))}
                                />
                                <label
                                    htmlFor="terms_accepted"
                                    className={`flex items-start md:items-center gap-4 cursor-pointer transition-colors`}
                                >
                                    <div className={`flex flex-shrink-0 items-center justify-center w-6 h-6 rounded border-2 mt-0.5 md:mt-0 ${formData.termsAccepted ? 'border-primary' : 'border-input bg-card'}`}>
                                        {formData.termsAccepted && <FiCheck className="w-6 h-5 rounded-sm text-white primaryBg" strokeWidth={3} />}
                                    </div>
                                    <span className="text-base font-medium brandColor whitespace-normal break-words">
                                        {t("agentVerificationConsent")} {' '}
                                        <Link href={`/terms-and-conditions${langParam}`} className="underline primaryColor underline-offset-2 text-primaryBg">
                                            {t("termsAndConditions")}
                                        </Link>{" "}
                                        {t("and")} {' '}
                                        <Link href={`/privacy-policy${langParam}`} className="underline primaryColor underline-offset-2 text-primaryBg">
                                            {t("privacyPolicy")}
                                        </Link>
                                    </span>
                                </label>
                            </div>
                        </div>
                    )}
                </div>
                <div className="mt-16 flex flex-row items-center justify-end gap-4">
                    {stepIndex > 0 && (
                        <button
                            onClick={handlePrev}
                            className="flex items-center gap-2 px-6 py-3 h-12 rounded-xl border border-border bg-card text-foreground font-bold text-sm hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <FiArrowLeft className="w-4 h-4 rtl:rotate-180" />
                            {t("previous")}
                        </button>
                    )}
                    <button
                        onClick={handleNext}
                        disabled={isSubmitting || (isLastStep && !formData.termsAccepted)}
                        className={`flex items-center gap-2 px-3 py-2 md:px-6 md:py-3 h-12 rounded-lg bg-primary text-primary-foreground font-bold text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isLastStep && !formData.termsAccepted ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90'}`}
                    >
                        {isSubmitting ? t("processing") : isLastStep ? t("applyForAgent") : t("next")}
                        {!isLastStep && <FiArrowRight className="w-4 h-4 rtl:rotate-180" />}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BecomeAgentForm;