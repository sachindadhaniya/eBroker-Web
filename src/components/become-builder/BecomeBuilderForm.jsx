import React, { useState, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useQuery } from '@tanstack/react-query';
import { applyBuilderVerificationApi, getBuilderVerificationFormApi, getUserProfileApi, getBuilderVerificationFormValuesApi } from '@/api/apiRoutes';
import DynamicFormStep from './DynamicFormStep';
import BecomeBuilderHeader from './BecomeBuilderHeader';
import { FiCheck, FiArrowLeft, FiArrowRight, FiLock } from 'react-icons/fi';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/router';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useTranslation } from '../context/TranslationContext';
import { updateUserProfile } from '@/redux/slices/authSlice';
import { useDispatch, useSelector } from 'react-redux';
import { MdInfo } from 'react-icons/md';

const LoginModal = dynamic(() => import("../modal/LoginModal"), { ssr: false });

const BecomeBuilderForm = () => {
    const t = useTranslation();
    const router = useRouter();
    const dispatch = useDispatch();
    const { lang } = router?.query;
    const userData = useSelector((state) => state.User?.data);
    const isBuilderFormRejected = userData?.become_builder_status === "rejected";
    const isBuilderFormPending = userData?.become_builder_status === "pending";
    const isBuilderFormApproved = userData?.become_builder_status === "approved";
    const langParam = typeof lang === 'string' ? `?lang=${lang}` : '';

    const [showLogin, setShowLogin] = useState(false);
    const [formData, setFormData] = useState({});
    const [errors, setErrors] = useState({});
    const [stepIndex, setStepIndex] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Fetch form fields from the API using TanStack Query
    const formQuery = useQuery({
        queryKey: ['builderVerificationForm', 'become_builder'],
        queryFn: async () => {
            const response = await getBuilderVerificationFormApi({ form_type: 'become_builder' });
            return response?.data || [];
        },
    });

    const builderVerificationFormValuesQuery = useQuery({
        queryKey: ['builderVerificationFormValues', 'become_builder'],
        queryFn: async () => {
            const response = await getBuilderVerificationFormValuesApi({ form_type: 'become_builder' });
            return response?.data || {};
        },
        enabled: !!userData?.id,
    });

    const [isDataLoaded, setIsDataLoaded] = useState(false);

    useEffect(() => {
        if (!router?.isReady) return;
        if (isBuilderFormApproved) {
            toast.success(t("builderFormApprovedMessage"), {
                icon: <MdInfo className='primarycolor size-6 flex-shrink-0' />
            });
            router?.push(`/?lang=${lang}`);
            return;
        } else if (isBuilderFormPending) {
            toast.error(t("builderFormPendingMessage"), {
                icon: <MdInfo className='primarycolor size-6 flex-shrink-0' />
            });
            router?.push(`/?lang=${lang}`);
        }
    }, [isBuilderFormPending, isBuilderFormApproved, lang]);

    // Transform API response into steps grouped by sections
    const steps = useMemo(() => {
        if (!formQuery.data || !Array.isArray(formQuery.data)) return [];

        // API already provides sections in the data array
        return formQuery.data.map((section, idx) => {
            const fields = Array.isArray(section.builder_verification_forms)
                ? section.builder_verification_forms.map(field => ({
                    id: field.id,
                    formKey: `${section.id}_${field.id}`,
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
        if (builderVerificationFormValuesQuery.data?.values && !isDataLoaded && steps.length > 0) {
            const valuesById = {};
            builderVerificationFormValuesQuery.data.values.forEach(item => {
                const id = item.verify_form?.id ?? item.builder_verification_form_id;
                if (id != null) valuesById[id] = item.value;
            });
            const initialData = {};
            steps.forEach(step => {
                step.fields.forEach(field => {
                    if (Object.prototype.hasOwnProperty.call(valuesById, field.id)) {
                        initialData[field.formKey] = valuesById[field.id];
                    }
                });
            });
            setFormData(initialData);
            setIsDataLoaded(true);
        }
    }, [builderVerificationFormValuesQuery.data, steps, isDataLoaded]);

    const isLastStep = stepIndex === steps.length - 1;

    const getFieldValue = (field) => {
        const value = formData[field.formKey];

        if (field.type === 'checkbox') {
            return Array.isArray(value) ? value.join(',') : '';
        }

        if (field.type === 'file') {
            return value instanceof File ? value : value || '';
        }

        return value ?? '';
    };

    // Validate a list of fields and return an errors map { fieldKey: errorMessage }
    const buildErrors = (fields) => {
        const newErrors = {};
        for (const field of fields) {
            if (!field.required) continue;
            if (field.type === 'checkbox') {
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
        if (!userData) {
            setShowLogin(true);
            return;
        }

        if (!validateAllSteps()) {
            return;
        }

        const formFields = steps.flatMap((step) =>
            step.fields.map((field) => ({
                id: field.id,
                value: getFieldValue(field),
            })),
        ).filter(({ value }) => value !== '' && value !== null && value !== undefined);

        setIsSubmitting(true);

        try {
            const response = await applyBuilderVerificationApi({
                form_type: 'become_builder',
                form_fields: formFields,
            });

            if (!response?.error) {
                toast.success(t(response?.message || "success"));
                fetchUserData();
                router.push(`/become-builder?lang=${lang || 'en'}`);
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
                <BecomeBuilderHeader />
                <div className="container py-16 px-4 md:px-0">
                    <div className="flex items-center justify-between w-full pb-16">
                        <Skeleton className="h-8 w-40" />
                        <Skeleton className="h-0.5 flex-grow mx-4" />
                        <Skeleton className="h-8 w-40" />
                        <Skeleton className="h-0.5 flex-grow mx-4" />
                        <Skeleton className="h-8 w-40" />
                    </div>
                    <div className="bg-card border border-border rounded-2xl shadow-card">
                        <Skeleton className="h-16 rounded-t-2xl" />
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Skeleton className="h-14 rounded-xl" />
                            <Skeleton className="h-14 rounded-xl" />
                            <Skeleton className="h-14 rounded-xl" />
                            <Skeleton className="h-14 rounded-xl" />
                            <Skeleton className="h-32 rounded-xl col-span-2" />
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
                <BecomeBuilderHeader />
                <div className="container py-16 px-4 md:px-0">
                    <div className="bg-destructive/10 border border-destructive/30 rounded-2xl p-6 text-center shadow-card">
                        <p className="text-destructive font-medium">{t("failedToLoadForm")}</p>
                        <button
                            onClick={() => formQuery.refetch()}
                            className="mt-4 px-6 py-2 brandBg text-white rounded-xl hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
                <BecomeBuilderHeader />
                <div className="container py-16 px-4 md:px-0">
                    <div className="bg-card border border-border rounded-2xl p-6 text-center shadow-card">
                        <p className="text-muted-foreground font-medium">{t("noFormFieldsAvailable")}</p>
                    </div>
                </div>
            </div>
        );
    }

    // Visitor Login Gate
    if (!userData) {
        return (
            <div className="mx-auto bg-background min-h-screen">
                <BecomeBuilderHeader />
                <div className="container py-16 px-4 md:px-0">
                    <div className="max-w-2xl mx-auto text-center bg-card rounded-2xl p-8 sm:p-12 shadow-card border border-border">
                        <div className="size-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4 text-2xl">
                            <FiLock className="size-8" />
                        </div>
                        <h2 className="text-2xl font-bold text-foreground mb-2">
                            {t("signInToApplyBuilder") || "Sign In to Register as a Builder / Developer"}
                        </h2>
                        <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">
                            {t("signInToApplyBuilderDesc") || "You need an active user account to submit builder verification, showcase projects, and manage unit inventories."}
                        </p>
                        <button
                            type="button"
                            onClick={() => setShowLogin(true)}
                            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl brandBg hover:opacity-90 text-white font-semibold text-sm transition-all shadow-soft-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t("loginOrRegister") || "Login / Register"}
                        </button>
                        <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto bg-background min-h-screen">

            <BecomeBuilderHeader />

            <div className="container py-16 px-4 md:px-0">
                {/* Stepper Header */}
                <div className="flex flex-col gap-2 md:flex-row md:gap-0 items-center justify-between w-full pb-10 md:pb-16 relative">
                    <div className="flex-grow h-0.5 bg-border mx-2 md:mx-4" />
                    {steps.map((step, idx) => (
                        <React.Fragment key={step.id}>
                            <div className="flex items-center gap-2 px-1 md:px-4">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-md font-bold transition-colors ${stepIndex === idx
                                    ? 'text-foreground'
                                    : stepIndex > idx
                                        ? 'primaryBg text-white'
                                        : 'text-muted-foreground'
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
                <div className="bg-card border border-border rounded-2xl shadow-card">
                    <div className="p-6 border-b border-border bg-muted/40 rounded-t-2xl">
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
                                    <div className={`flex flex-shrink-0 items-center justify-center w-6 h-6 rounded border-2 mt-0.5 md:mt-0 ${formData.termsAccepted ? 'border-primary' : 'border-muted-foreground bg-background'}`}>
                                        {formData.termsAccepted && <FiCheck className="w-6 h-5 rounded-sm text-white primaryBg" strokeWidth={3} />}
                                    </div>
                                    <span className="text-base font-medium text-foreground whitespace-normal break-words">
                                        {t("builderVerificationConsent")} {' '}
                                        <Link href={`/terms-and-conditions${langParam}`} className="underline primaryColor underline-offset-2 text-primaryBg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded">
                                            {t("termsAndConditions")}
                                        </Link>{" "}
                                        {t("and")} {' '}
                                        <Link href={`/privacy-policy${langParam}`} className="underline primaryColor underline-offset-2 text-primaryBg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded">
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
                        className={`flex items-center gap-2 px-3 py-2 md:px-6 md:py-3 h-12 rounded-xl brandBg text-white font-bold text-sm transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isLastStep && !formData.termsAccepted ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90'}`}
                    >
                        {isSubmitting ? t("processing") : isLastStep ? t("applyForBuilder") : t("next")}
                        {!isLastStep && <FiArrowRight className="w-4 h-4 rtl:rotate-180" />}
                    </button>
                </div>
            </div>
            <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
        </div>
    );
};

export default BecomeBuilderForm;
