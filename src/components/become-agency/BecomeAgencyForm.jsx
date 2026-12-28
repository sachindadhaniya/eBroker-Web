import React, { useState, useMemo, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useQuery } from '@tanstack/react-query';
import { applyAgencyVerificationApi, getAgencyVerificationFormApi, getUserProfileApi, getAgencyVerificationFormValuesApi } from '@/api/apiRoutes';
import DynamicFormStep from './DynamicFormStep';
import BecomeAgencyHeader from './BecomeAgencyHeader';
import { FiCheck, FiArrowLeft, FiArrowRight, FiLock } from 'react-icons/fi';
import { Skeleton } from '@/components/ui/skeleton';
import { useRouter } from 'next/router';
import toast from 'react-hot-toast';
import { useTranslation } from '../context/TranslationContext';
import { updateUserProfile } from '@/redux/slices/authSlice';
import { useDispatch, useSelector } from 'react-redux';
import { MdInfo } from 'react-icons/md';

const LoginModal = dynamic(() => import("../modal/LoginModal"), { ssr: false });

const BecomeAgencyForm = () => {
    const t = useTranslation();
    const router = useRouter();
    const dispatch = useDispatch();
    const { lang } = router?.query;
    const userData = useSelector((state) => state.User?.data);
    const isAgencyFormRejected = userData?.become_agency_status === "rejected";
    const isAgencyFormPending = userData?.become_agency_status === "pending";
    const isAgencyFormApproved = userData?.become_agency_status === "approved";

    const [showLogin, setShowLogin] = useState(false);
    const [formData, setFormData] = useState({
        agency_name: userData?.name || '',
        agency_email: userData?.email || '',
        agency_mobile: userData?.mobile || '',
    });
    const [errors, setErrors] = useState({});
    const [stepIndex, setStepIndex] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Fetch form fields from the API using TanStack Query (public route now)
    const formQuery = useQuery({
        queryKey: ['agencyVerificationForm', 'become_agency'],
        queryFn: async () => {
            const response = await getAgencyVerificationFormApi({ form_type: 'become_agency' });
            return response?.data || [];
        },
    });

    const agencyVerificationFormValuesQuery = useQuery({
        queryKey: ['agencyVerificationFormValues', 'become_agency'],
        queryFn: async () => {
            const response = await getAgencyVerificationFormValuesApi({ form_type: 'become_agency' });
            return response?.data || {};
        },
        enabled: !!userData?.id,
    });

    const [isDataLoaded, setIsDataLoaded] = useState(false);

    useEffect(() => {
        if (!router?.isReady) return;
        if (isAgencyFormApproved) {
            toast.success(t("agencyFormApprovedMessage") || "Your agency application is already approved!", {
                icon: <MdInfo className='primarycolor size-6 flex-shrink-0' />
            });
            router?.push(`/?lang=${lang || 'en'}`);
            return;
        } else if (isAgencyFormPending) {
            toast.error(t("agencyFormPendingMessage") || "Your agency application is currently under review.", {
                icon: <MdInfo className='primarycolor size-6 flex-shrink-0' />
            });
            router?.push(`/?lang=${lang || 'en'}`);
        }
    }, [isAgencyFormPending, isAgencyFormApproved, lang, router?.isReady]);

    useEffect(() => {
        if (userData && !formData.agency_name && !isDataLoaded) {
            setFormData(prev => ({
                ...prev,
                agency_name: prev.agency_name || userData?.name || '',
                agency_email: prev.agency_email || userData?.email || '',
                agency_mobile: prev.agency_mobile || userData?.mobile || '',
            }));
        }
    }, [userData, isDataLoaded]);

    useEffect(() => {
        if (agencyVerificationFormValuesQuery.data && !isDataLoaded) {
            const agency = agencyVerificationFormValuesQuery.data.agency || {};
            const values = agencyVerificationFormValuesQuery.data.values || [];
            const valuesById = {};
            values.forEach(item => {
                const id = item.verify_form?.id ?? item.agency_verification_form_id;
                if (id != null) valuesById[id] = item.value;
            });
            setFormData(prev => {
                const next = {
                    ...prev,
                    agency_name: agency.name || prev.agency_name || '',
                    agency_email: agency.email || prev.agency_email || '',
                    agency_mobile: agency.phone || prev.agency_mobile || '',
                    agency_address: agency.address || prev.agency_address || '',
                    agency_about: agency.about || prev.agency_about || '',
                    agency_rera: agency.rera_number || prev.agency_rera || '',
                };
                if (Array.isArray(formQuery.data)) {
                    formQuery.data.forEach(section => {
                        (section.agency_verification_forms || []).forEach(field => {
                            if (Object.prototype.hasOwnProperty.call(valuesById, field.id)) {
                                next[`${section.id}_${field.id}`] = valuesById[field.id];
                            }
                        });
                    });
                }
                return next;
            });
            setIsDataLoaded(true);
        }
    }, [agencyVerificationFormValuesQuery.data, formQuery.data, isDataLoaded]);

    // Transform API response into steps with Agency Profile as Step 1
    const steps = useMemo(() => {
        const agencyProfileStep = {
            id: 'agency_profile',
            title: t("agencyDetails") || "Agency Profile",
            fields: [
                {
                    id: 'agency_name',
                    name: 'agency_name',
                    label: t("agencyName") || "Agency / Firm Name",
                    type: 'text',
                    placeholder: t("enterAgencyName") || "e.g. Apex Realty International",
                    required: true,
                },
                {
                    id: 'agency_email',
                    name: 'agency_email',
                    label: t("agencyEmail") || "Official Work Email",
                    type: 'text',
                    placeholder: t("enterAgencyEmail") || "e.g. contact@apexrealty.in",
                    required: true,
                },
                {
                    id: 'agency_mobile',
                    name: 'agency_mobile',
                    label: t("agencyPhone") || "Contact / Phone Number",
                    type: 'text',
                    placeholder: t("enterAgencyPhone") || "e.g. +91 9876543210",
                    required: true,
                },
                {
                    id: 'agency_rera',
                    name: 'agency_rera',
                    label: t("agencyReraNumber") || "Agency RERA Broker Registration No.",
                    type: 'text',
                    placeholder: "e.g. AG/PR/GJ/2026/00192 (optional)",
                    required: false,
                },
                {
                    id: 'agency_address',
                    name: 'agency_address',
                    label: t("agencyAddress") || "Registered Office Address",
                    type: 'textarea',
                    placeholder: t("enterAgencyAddress") || "Full office street address, city, state, pincode",
                    required: false,
                },
                {
                    id: 'agency_about',
                    name: 'agency_about',
                    label: t("aboutAgency") || "About Agency / Brokerage Overview",
                    type: 'textarea',
                    placeholder: "Overview of your brokerage, team size, core localities...",
                    required: false,
                },
                {
                    id: 'agency_logo',
                    name: 'agency_logo',
                    label: t("agencyLogo") || "Agency Brand Logo",
                    type: 'file',
                    required: false,
                },
            ]
        };

        const apiSteps = (!formQuery.data || !Array.isArray(formQuery.data)) ? [] : formQuery.data.map((section, idx) => {
            const fields = Array.isArray(section.agency_verification_forms)
                ? section.agency_verification_forms.map(field => ({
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
                    form_fields_values: (field.form_fields_values || []).map(opt => ({
                        ...opt,
                        translated_value: opt.translated_value ?? opt.value,
                    })),
                }))
                : [];

            return {
                id: `step_${section.id || idx + 1}`,
                title: section.translated_name || section.name || `Step ${idx + 2}`,
                fields: fields,
            };
        }).filter(step => step.fields.length > 0);

        return [agencyProfileStep, ...apiSteps];
    }, [formQuery.data, t]);

    const isLastStep = steps.length > 0 && stepIndex === steps.length - 1;

    const getFieldValue = (field) => {
        const key = field.formKey || field.name;
        const value = formData[key];

        if (field.type === 'checkbox' || field.type === 'chips') {
            return Array.isArray(value) ? value.join(',') : '';
        }

        if (field.type === 'file') {
            return value instanceof File ? value : value || '';
        }

        return value ?? '';
    };

    const buildErrors = (fields) => {
        const newErrors = {};
        for (const field of fields) {
            if (!field.required) continue;
            const key = field.formKey || field.name;
            if (field.type === 'checkbox' || field.type === 'chips') {
                const rawValue = formData[key];
                if (!Array.isArray(rawValue) || rawValue.length === 0) {
                    newErrors[key] = `${field.label} ${t("isRequired") || "is required"}`;
                }
            } else if (field.type === 'file') {
                const value = getFieldValue(field);
                if (!value) {
                    newErrors[key] = `${field.label} ${t("isRequired") || "is required"}`;
                }
            } else if (field.type === 'toggle') {
                // boolean
            } else {
                const value = getFieldValue(field);
                if (value === '' || value === null || value === undefined) {
                    newErrors[key] = `${field.label} ${t("isRequired") || "is required"}`;
                }
            }
        }
        return newErrors;
    };

    const validateCurrentStep = () => {
        const currentFields = steps[stepIndex]?.fields || [];
        const stepErrors = buildErrors(currentFields);
        setErrors(stepErrors);
        if (Object.keys(stepErrors).length > 0) {
            toast.error(t("allFieldsRequired") || "Please fill all required fields");
            return false;
        }
        return true;
    };

    const validateAllSteps = () => {
        const allErrors = {};
        for (const step of steps) {
            Object.assign(allErrors, buildErrors(step.fields));
        }
        setErrors(allErrors);
        if (Object.keys(allErrors).length > 0) {
            toast.error(t("allFieldsRequired") || "Please fill all required fields");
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

        const dynamicFields = steps.flatMap((step) =>
            step.fields
                .filter(f => typeof f.id === 'number')
                .map((field) => ({
                    id: field.id,
                    value: getFieldValue(field),
                }))
                .filter(({ value }) => value !== '' && value !== null && value !== undefined)
        );

        setIsSubmitting(true);

        try {
            const agencyName = formData.agency_name || userData?.name;
            const email = formData.agency_email || userData?.email;
            const phone = formData.agency_mobile || userData?.mobile;

            const payload = {
                form_type: 'become_agency',
                agency_name: agencyName,
                name: agencyName,
                email: email,
                phone: phone,
                mobile: phone,
                address: formData.agency_address || '',
                about: formData.agency_about || '',
                rera_number: formData.agency_rera || formData['Agency RERA Broker License'] || '',
                form_fields: dynamicFields,
            };

            if (formData.agency_logo instanceof File) {
                payload.logo = formData.agency_logo;
            }

            const response = await applyAgencyVerificationApi(payload);

            if (!response?.error) {
                toast.success(t(response?.message || "success") || "Application submitted successfully!");
                fetchUserData();
                router.push(`/become-agency?lang=${lang || 'en'}`);
                return;
            }

            toast.error(t(response?.message || "errorOccurred") || "Something went wrong");
        } catch (error) {
            console.error("Agency submission error:", error);
            toast.error(t(error?.message || "errorOccurred") || "Submission failed");
        } finally {
            setIsSubmitting(false);
        }
    };

    const fetchUserData = async () => {
        try {
            const res = await getUserProfileApi();
            if (res.data) {
                dispatch(updateUserProfile({
                    data: res.data
                }));
            }
        } catch (error) {
            console.error("Error fetching user data:", error);
        }
    };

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

    const handleFileChange = (e) => {
        const { name, files, value } = e.target;
        if (files && files.length > 0) {
            setFormData(prev => ({ ...prev, [name]: files[0] }));
            clearError(name);
        } else if (value instanceof File) {
            setFormData(prev => ({ ...prev, [name]: value }));
            clearError(name);
        } else {
            setFormData(prev => ({ ...prev, [name]: null }));
        }
    };

    const handleToggleChange = (e) => {
        const { name, checked, type, value } = e.target;
        if (type === 'checkbox' && value) {
            setFormData(prevData => {
                const existing = prevData[name] || [];
                const next = checked
                    ? [...existing, value]
                    : existing.filter(v => v !== value);
                if (next.length > 0) clearError(name);
                return { ...prevData, [name]: next };
            });
        } else {
            setFormData(prev => ({ ...prev, [name]: checked ? 1 : 0 }));
            clearError(name);
        }
    };

    const handleNext = () => {
        if (validateCurrentStep()) {
            setStepIndex(prev => Math.min(prev + 1, steps.length - 1));
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleBack = () => {
        setStepIndex(prev => Math.max(prev - 1, 0));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (formQuery.isLoading) {
        return (
            <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto space-y-8">
                    <Skeleton className="h-16 w-full rounded-2xl" />
                    <Skeleton className="h-96 w-full rounded-2xl" />
                </div>
            </div>
        );
    }

    // Login Gate for visitors
    if (!userData) {
        return (
            <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-2xl mx-auto text-center bg-card rounded-2xl p-8 sm:p-12 shadow-card border border-border">
                    <div className="size-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4 text-2xl">
                        <FiLock className="size-8" />
                    </div>
                    <h2 className="text-2xl font-bold text-foreground mb-2">
                        {t("signInToApplyAgency") || "Sign In to Register Your Agency"}
                    </h2>
                    <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">
                        {t("signInToApplyAgencyDesc") || "You need an active user account to submit an agency registration and manage your brokerage team."}
                    </p>
                    <button
                        type="button"
                        onClick={() => setShowLogin(true)}
                        className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-sm transition-all shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {t("loginOrRegister") || "Login / Register"}
                    </button>
                    <LoginModal showLogin={showLogin} setShowLogin={setShowLogin} />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <BecomeAgencyHeader
                    steps={steps}
                    currentStepIndex={stepIndex}
                    onStepClick={(idx) => {
                        if (idx < stepIndex) setStepIndex(idx);
                    }}
                />

                <div className="bg-card rounded-2xl p-6 sm:p-10 shadow-card border border-border mt-8 transition-all">
                    {steps.length > 0 && steps[stepIndex] ? (
                        <div>
                            <div className="mb-8 border-b border-border pb-5">
                                <span className="text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full">
                                    Step {stepIndex + 1} of {steps.length}
                                </span>
                                <h2 className="text-2xl font-bold text-foreground mt-2">
                                    {steps[stepIndex].title}
                                </h2>
                                <p className="text-sm text-muted-foreground mt-1">
                                    {steps[stepIndex].id === 'agency_profile'
                                        ? "Provide your legal agency identity and corporate contact details."
                                        : "Complete required regulatory license and office verification."}
                                </p>
                            </div>

                            <DynamicFormStep
                                fields={steps[stepIndex].fields}
                                formData={formData}
                                errors={errors}
                                onInputChange={handleInputChange}
                                onFileChange={handleFileChange}
                                onToggleChange={handleToggleChange}
                            />
                        </div>
                    ) : (
                        <div className="text-center py-12 space-y-4">
                            <div className="size-16 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto text-2xl">
                                🏢
                            </div>
                            <h3 className="text-xl font-bold text-foreground">Agency Application Form</h3>
                            <p className="text-muted-foreground max-w-md mx-auto text-sm">
                                Standard agency onboarding questions. Click below to submit your agency verification request.
                            </p>
                        </div>
                    )}

                    <div className="mt-10 pt-6 border-t border-border flex items-center justify-between">
                        {stepIndex > 0 ? (
                            <button
                                type="button"
                                onClick={handleBack}
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border bg-card text-sm font-semibold text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <FiArrowLeft className="size-4 rtl:rotate-180" />
                                {t("back") || "Back"}
                            </button>
                        ) : <div />}

                        {isLastStep || steps.length === 0 ? (
                            <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={handleSubmit}
                                className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all shadow-card disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {isSubmitting ? (
                                    <span>{t("submitting") || "Submitting..."}</span>
                                ) : (
                                    <>
                                        <FiCheck className="size-4" />
                                        {t("submitApplication") || "Submit Application"}
                                    </>
                                )}
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={handleNext}
                                className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all shadow-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {t("continue") || "Continue"}
                                <FiArrowRight className="size-4 rtl:rotate-180" />
                            </button>
                        )}
                    </div>
                </div>
            </div>
            <LoginModal showLogin={showLogin} setShowLogin={setShowLogin} />
        </div>
    );
};

export default BecomeAgencyForm;
