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
        if (agencyVerificationFormValuesQuery.data?.agency && !isDataLoaded) {
            const agency = agencyVerificationFormValuesQuery.data.agency;
            setFormData(prev => ({
                ...prev,
                agency_name: agency.name || prev.agency_name || '',
                agency_email: agency.email || prev.agency_email || '',
                agency_mobile: agency.phone || prev.agency_mobile || '',
                agency_address: agency.address || prev.agency_address || '',
                agency_about: agency.about || prev.agency_about || '',
                agency_rera: agency.rera_number || prev.agency_rera || '',
            }));
            setIsDataLoaded(true);
        }
    }, [agencyVerificationFormValuesQuery.data, isDataLoaded]);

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
                    name: field.name,
                    label: field.translated_name || field.name,
                    type: field.field_type || 'text',
                    placeholder: field.placeholder || `Enter ${field.translated_name || field.name}`,
                    required: field.required === 1 || field.required === true,
                    form_fields_values: field.form_fields_values || [],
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
        const value = formData[field.name];

        if (field.type === 'checkbox') {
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
            if (field.type === 'checkbox') {
                const rawValue = formData[field.name];
                if (!Array.isArray(rawValue) || rawValue.length === 0) {
                    newErrors[field.name] = `${field.label} ${t("isRequired") || "is required"}`;
                }
            } else if (field.type === 'file') {
                const value = getFieldValue(field);
                if (!value) {
                    newErrors[field.name] = `${field.label} ${t("isRequired") || "is required"}`;
                }
            } else if (field.type === 'toggle') {
                // boolean
            } else {
                const value = getFieldValue(field);
                if (value === '' || value === null || value === undefined) {
                    newErrors[field.name] = `${field.label} ${t("isRequired") || "is required"}`;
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

    const handleFileChange = (name, file) => {
        setFormData(prev => ({ ...prev, [name]: file }));
        clearError(name);
    };

    const handleToggleChange = (name, checked) => {
        setFormData(prev => ({ ...prev, [name]: checked ? 1 : 0 }));
        clearError(name);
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
            <div className="min-h-screen bg-gray-50/50 py-12 px-4 sm:px-6 lg:px-8">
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
            <div className="min-h-screen bg-gray-50/50 py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-2xl mx-auto text-center bg-white rounded-3xl p-8 sm:p-12 shadow-xl border border-gray-100">
                    <div className="size-16 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto mb-4 text-2xl">
                        <FiLock className="size-8" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                        {t("signInToApplyAgency") || "Sign In to Register Your Agency"}
                    </h2>
                    <p className="text-gray-600 text-sm mb-6 max-w-md mx-auto">
                        {t("signInToApplyAgencyDesc") || "You need an active user account to submit an agency registration and manage your brokerage team."}
                    </p>
                    <button
                        type="button"
                        onClick={() => setShowLogin(true)}
                        className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-sm transition-all shadow-lg shadow-purple-200"
                    >
                        {t("loginOrRegister") || "Login / Register"}
                    </button>
                    <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <BecomeAgencyHeader
                    steps={steps}
                    currentStepIndex={stepIndex}
                    onStepClick={(idx) => {
                        if (idx < stepIndex) setStepIndex(idx);
                    }}
                />

                <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-xl shadow-gray-100 border border-gray-100 mt-8 transition-all">
                    {steps.length > 0 && steps[stepIndex] ? (
                        <div>
                            <div className="mb-8 border-b border-gray-100 pb-5">
                                <span className="text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full">
                                    Step {stepIndex + 1} of {steps.length}
                                </span>
                                <h2 className="text-2xl font-bold text-gray-900 mt-2">
                                    {steps[stepIndex].title}
                                </h2>
                                <p className="text-sm text-gray-500 mt-1">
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
                            <div className="size-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto text-2xl">
                                🏢
                            </div>
                            <h3 className="text-xl font-bold text-gray-900">Agency Application Form</h3>
                            <p className="text-gray-500 max-w-md mx-auto text-sm">
                                Standard agency onboarding questions. Click below to submit your agency verification request.
                            </p>
                        </div>
                    )}

                    <div className="mt-10 pt-6 border-t border-gray-100 flex items-center justify-between">
                        {stepIndex > 0 ? (
                            <button
                                type="button"
                                onClick={handleBack}
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                            >
                                <FiArrowLeft className="size-4" />
                                {t("back") || "Back"}
                            </button>
                        ) : <div />}

                        {isLastStep || steps.length === 0 ? (
                            <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={handleSubmit}
                                className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-all shadow-md shadow-primary/20 disabled:opacity-50"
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
                                className="inline-flex items-center gap-2 px-8 py-3 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-all shadow-md shadow-primary/20"
                            >
                                {t("continue") || "Continue"}
                                <FiArrowRight className="size-4" />
                            </button>
                        )}
                    </div>
                </div>
            </div>
            <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} />
        </div>
    );
};

export default BecomeAgencyForm;
