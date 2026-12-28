"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import { FiCheck } from "react-icons/fi";
import { useRouter } from "next/router";
import toast from "react-hot-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "../context/TranslationContext";
import { isVerificationFieldVisible } from "@/utils/verificationFormUtils";
import {
    getUserProfileApi,
    getUserVerificationFieldsApi,
    getUserVerificationValuesApi,
    submitUserVerificationApi,
} from "@/api/apiRoutes";
import { updateUserProfile } from "@/redux/slices/authSlice";

const UserVerificationForm = () => {
    const t = useTranslation();
    const router = useRouter();
    const dispatch = useDispatch();
    const { lang } = router?.query;
    const userData = useSelector((state) => state.User?.data);
    const verificationStatus = String(userData?.user_verification_status || "").toLowerCase();
    const isVerified = userData?.is_user_verified === true || verificationStatus === "approved";
    const isVerificationPending = verificationStatus === "pending";

    const [formData, setFormData] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isDataLoaded, setIsDataLoaded] = useState(false);
    const [isRedirecting, setIsRedirecting] = useState(false);
    // Skips the stale-status toast/redirect when redux flips to pending right after this form's own resubmit
    const justSubmittedRef = useRef(false);

    const normalizeFields = (data) => {
        if (!Array.isArray(data)) return [];

        const isFlatArray = data.some((item) => item?.field_type) && !data.some((item) => item?.user_verification_forms);

        if (isFlatArray) {
            return data.map((field) => ({
                id: field.id,
                name: field.name,
                label: field.translated_name || field.name,
                type: field.field_type || "text",
                placeholder: field.placeholder || `Enter ${field.translated_name || field.name}`,
                help_text: field.help_text || null,
                default_value: field.default_value ?? "",
                field_width: field.field_width || "full",
                validation_rules: field.validation_rules || null,
                conditional_logic: field.conditional_logic || null,
                required: field.is_required === 1 || field.is_required === true || field.required === 1 || field.required === true,
                form_fields_values: (field.form_fields_values || []).map((option) => ({
                    ...option,
                    translated_value: option.translated_value ?? option.value,
                })),
            }));
        }

        return data.flatMap((section) =>
            (section.user_verification_forms || section.agent_verification_forms || []).map((field) => ({
                id: field.id,
                name: field.name,
                label: field.translated_name || field.name,
                type: field.field_type || "text",
                placeholder: field.placeholder || `Enter ${field.translated_name || field.name}`,
                help_text: field.help_text || null,
                default_value: field.default_value ?? "",
                field_width: field.field_width || "full",
                validation_rules: field.validation_rules || null,
                conditional_logic: field.conditional_logic || null,
                required: field.is_required === 1 || field.is_required === true || field.required === 1 || field.required === true,
                form_fields_values: (field.form_fields_values || []).map((option) => ({
                    ...option,
                    translated_value: option.translated_value ?? option.value,
                })),
            })),
        );
    };

    const formQuery = useQuery({
        queryKey: ["userVerificationForm"],
        queryFn: async () => {
            const response = await getUserVerificationFieldsApi({});
            return response?.data || [];
        },
    });

    const formValuesQuery = useQuery({
        queryKey: ["userVerificationFormValues"],
        queryFn: async () => {
            const response = await getUserVerificationValuesApi({});
            return response?.data || {};
        },
    });

    const fields = useMemo(() => normalizeFields(formQuery.data), [formQuery.data]);

    useEffect(() => {
        if (!router.isReady) return;
        if (justSubmittedRef.current) return;

        if (isVerified) {
            setIsRedirecting(true);
            toast.success(t("userVerificationApprovedMessage"));
            router.replace(`/user/profile?lang=${lang || "en"}`);
            return;
        }

        if (isVerificationPending) {
            setIsRedirecting(true);
            toast.error(t("userVerificationPendingMessage"));
            router.replace(`/user/profile?lang=${lang || "en"}`);
        }
    }, [isVerified, isVerificationPending, lang, router, t]);

    useEffect(() => {
        if (!isDataLoaded && formValuesQuery.data) {
            const values =
                formValuesQuery.data?.verify_customer_values ||
                formValuesQuery.data?.user_verification_values ||
                formValuesQuery.data?.values ||
                [];

            const fieldById = {};
            fields.forEach((field) => {
                fieldById[field.id] = field;
            });

            const initialData = {};
            values.forEach((item) => {
                const fieldId =
                    item.verify_customer_form_id ||
                    item.user_verification_form_id ||
                    item.agent_verification_form_id ||
                    item.verify_form?.id ||
                    item.user_form?.id;
                const field = fieldById[fieldId];
                const name = field?.name || item.verify_form?.name || item.user_form?.name;

                if (name && item.value != null) {
                    initialData[name] = item.value;
                }
            });

            if (Object.keys(initialData).length > 0) {
                setFormData(initialData);
                setIsDataLoaded(true);
            } else if (!formValuesQuery.isLoading) {
                setIsDataLoaded(true);
            }
        }
    }, [formValuesQuery.data, formValuesQuery.isLoading, fields, isDataLoaded]);

    if (isRedirecting) {
        return null;
    }

    const getFieldValue = (field) => {
        const value = formData[field.name];

        if (field.type === "checkbox") {
            return Array.isArray(value) ? value.join(",") : "";
        }

        if (field.type === "file") {
            return value instanceof File ? value : value || "";
        }

        return value ?? "";
    };

    const validateFields = () => {
        const valuesById = {};
        for (const f of fields) {
            valuesById[f.id] = formData[f.name];
        }
        for (const field of fields) {
            if (!isVerificationFieldVisible(field, valuesById)) continue;
            if (!field.required) continue;

            if (field.type === "checkbox") {
                const raw = formData[field.name];
                if (!Array.isArray(raw) || raw.length === 0) {
                    toast.error(`${field.label} ${t("isRequired")}`);
                    return false;
                }
                continue;
            }

            if (field.type === "file") {
                if (!formData[field.name]) {
                    toast.error(`${field.label} ${t("isRequired")}`);
                    return false;
                }
                continue;
            }

            const value = formData[field.name];
            if (value === undefined || value === null || value === "") {
                toast.error(`${field.label} ${t("isRequired")}`);
                return false;
            }
        }

        return true;
    };

    const fetchUserData = async () => {
        try {
            const response = await getUserProfileApi();
            if (response?.data) {
                dispatch(updateUserProfile({ data: response.data }));
            }
        } catch (error) {
            console.error("Error fetching user data:", error);
        }
    };

    const handleSubmit = async () => {
        if (!validateFields()) {
            return;
        }

        const formFields = fields.map((field) => ({
            id: field.id,
            value: getFieldValue(field),
        }));

        const filteredFields = formFields.filter(
            (field) => field.value !== null && field.value !== undefined && field.value !== "",
        );

        setIsSubmitting(true);

        try {
            const response = await submitUserVerificationApi({
                form_fields: filteredFields,
            });

            if (!response?.error) {
                justSubmittedRef.current = true;
                toast.success(t(response?.message || "success"));
                await fetchUserData();
                router.push(`/user/profile?lang=${lang || "en"}`);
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

    const handleInputChange = (event) => {
        const { name, value } = event.target;
        setFormData((previous) => ({ ...previous, [name]: value }));
    };

    const handleFileChange = (event) => {
        const { name, files } = event.target;

        if (files && files.length > 0) {
            setFormData((previous) => ({ ...previous, [name]: files[0] }));
        } else if (files && files.length === 0) {
            setFormData((previous) => ({ ...previous, [name]: null }));
        }
    };

    const handleToggleChange = (event) => {
        const { name, checked, type, value } = event.target;

        if (type === "checkbox" && value) {
            setFormData((previous) => {
                const existing = previous[name] || [];

                if (checked) {
                    return { ...previous, [name]: [...existing, value] };
                }

                return { ...previous, [name]: existing.filter((item) => item !== value) };
            });
            return;
        }

        setFormData((previous) => ({ ...previous, [name]: checked }));
    };

    const renderField = (field) => {
        switch (field.type) {
            case "number":
            case "text":
                return (
                    <div className="flex w-full flex-col gap-2" key={field.name}>
                        <label className="text-md font-medium text-foreground">
                            {field.label} {field.required && <span className="text-destructive">*</span>}
                        </label>
                        <input
                            type={field.type}
                            name={field.name}
                            value={formData[field.name] || ""}
                            onChange={handleInputChange}
                            placeholder={field.placeholder}
                            required={field.required}
                            className="text-md h-14 w-full rounded-xl border border-input bg-background px-4 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                    </div>
                );
            case "textarea":
                return (
                    <div className="flex w-full flex-col gap-2" key={field.name}>
                        <label className="text-md font-medium text-foreground">
                            {field.label} {field.required && <span className="text-destructive">*</span>}
                        </label>
                        <textarea
                            name={field.name}
                            value={formData[field.name] || ""}
                            onChange={handleInputChange}
                            placeholder={field.placeholder}
                            required={field.required}
                            rows={4}
                            className="text-md h-32 w-full resize-none rounded-xl border border-input bg-background p-4 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                    </div>
                );
            case "phone":
                return (
                    <div className="flex w-full flex-col gap-2" key={field.name}>
                        <label className="text-md font-medium text-foreground">
                            {field.label} {field.required && <span className="text-destructive">*</span>}
                        </label>
                        <input
                            type="tel"
                            name={field.name}
                            value={formData[field.name] || ""}
                            onChange={handleInputChange}
                            placeholder={field.placeholder}
                            required={field.required}
                            className="text-md h-14 w-full rounded-xl border border-input bg-background px-4 text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                    </div>
                );
            case "radio":
                return (
                    <div className="flex w-full flex-col gap-2" key={field.name}>
                        <label className="text-md font-medium text-foreground">
                            {field.label} {field.required && <span className="text-destructive">*</span>}
                        </label>
                        <div className="flex flex-row flex-wrap gap-4">
                            {field.form_fields_values?.map((option, optionIndex) => {
                                const optionValue = option.translated_value || option.value;
                                const isChecked = formData[field.name] === option.value;

                                return (
                                    <div key={`radio_${option?.id}_${optionIndex}`} className="flex max-w-full items-center">
                                        <input
                                            type="radio"
                                            id={`radio_${option?.id}_${optionIndex}`}
                                            name={field.name}
                                            className="hidden"
                                            value={option.value}
                                            checked={isChecked}
                                            onChange={handleInputChange}
                                        />
                                        <label
                                            htmlFor={`radio_${option?.id}_${optionIndex}`}
                                            className="flex min-h-14 w-fit max-w-full cursor-pointer items-center gap-3 rounded-xl border border-border bg-muted/40 px-4 transition-colors hover:bg-muted/70"
                                        >
                                            <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${isChecked ? "primaryBorderColor" : "border-border bg-card"}`}>
                                                {isChecked && <div className="primaryBg h-5 w-5 rounded-full" />}
                                            </div>
                                            <span className="min-w-0 flex-1 whitespace-normal break-all text-sm font-medium text-foreground">{optionValue}</span>
                                        </label>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            case "checkbox":
                return (
                    <div className="mt-2 flex w-full flex-col gap-2" key={field.name}>
                        <label className="text-md font-medium text-foreground">
                            {field.label} {field.required && <span className="text-destructive">*</span>}
                        </label>
                        <div className="flex flex-row flex-wrap gap-4">
                            {field.form_fields_values?.map((option, optionIndex) => {
                                const optionValue = option.translated_value || option.value;
                                const isChecked = (formData[field.name] || []).includes(option.value);

                                return (
                                    <div key={`checkbox_${option?.id}_${optionIndex}`} className="flex max-w-full items-center">
                                        <input
                                            type="checkbox"
                                            id={`checkbox_${option?.id}_${optionIndex}`}
                                            name={field.name}
                                            className="hidden"
                                            value={option.value}
                                            checked={isChecked}
                                            onChange={(event) => {
                                                const syntheticEvent = {
                                                    target: {
                                                        name: field.name,
                                                        type: "checkbox",
                                                        checked: event.target.checked,
                                                        value: option.value,
                                                    },
                                                };
                                                handleToggleChange(syntheticEvent);
                                            }}
                                        />
                                        <label
                                            htmlFor={`checkbox_${option?.id}_${optionIndex}`}
                                            className="flex min-h-14 w-fit max-w-full cursor-pointer items-center gap-3 rounded-xl border border-border bg-muted/40 px-4 transition-colors hover:bg-muted/70"
                                        >
                                            <div className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border-[1.5px] ${isChecked ? "primaryBorderColor" : "border-border bg-card"}`}>
                                                {isChecked && <FiCheck className="primaryBg h-[18px] w-[19px] rounded-[3px] text-white" strokeWidth={3} />}
                                            </div>
                                            <span className="min-w-0 flex-1 whitespace-normal break-all text-sm font-medium text-foreground">{optionValue}</span>
                                        </label>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            case "toggle":
                return (
                    <div className="flex w-full flex-col" key={field.name}>
                        <div className="flex h-16 w-full items-center justify-between rounded-xl border border-border bg-muted/40 px-4">
                            <span className="text-md font-medium text-foreground">{field.label}</span>
                            <label className="relative inline-flex cursor-pointer items-center">
                                <input
                                    type="checkbox"
                                    name={field.name}
                                    checked={formData[field.name] || false}
                                    onChange={handleToggleChange}
                                    className="peer sr-only"
                                />
                                <div className="peer h-6 w-11 rounded-full bg-muted after:absolute after:start-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:border after:border-border after:bg-card after:transition-all after:content-[''] peer-checked:primaryBg peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white" />
                            </label>
                        </div>
                    </div>
                );
            case "file":
                return (
                    <div className="flex w-full flex-col gap-2" key={field.name}>
                        <label className="text-md font-medium text-foreground">
                            {field.label} {field.required && <span className="text-destructive">*</span>}
                        </label>
                        <input
                            type="file"
                            name={field.name}
                            onChange={handleFileChange}
                            required={field.required && !formData[field.name]}
                            className="w-full rounded-xl border border-input bg-background px-4 py-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        />
                    </div>
                );
            default:
                return null;
        }
    };

    if (isVerified) {
        return (
            <div className="mx-auto">
                <div className="container px-4 py-8">
                    <div className="primaryBg flex flex-col gap-4 rounded-2xl border border-border p-6 text-white shadow-card">
                        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                            <div className="flex flex-col gap-2">
                                <h1 className="text-xl font-bold md:text-2xl">{t("verifyUserSuccessTitle")}</h1>
                                <p className="text-sm leading-6 opacity-90 md:text-base">{t("verifyUserSuccessDesc")}</p>
                            </div>
                            <div className="primaryColor flex items-center gap-2 rounded-xl bg-card px-3 py-2 text-sm font-semibold uppercase shadow-soft-xs">
                                <span>{t("verified")}</span>
                            </div>
                        </div>
                        <div className="flex justify-start">
                            <button
                                type="button"
                                onClick={() => router.push(`/user/profile?lang=${lang || "en"}`)}
                                className="primaryColor rounded-xl bg-card px-4 py-2.5 text-sm font-bold shadow-soft-xs transition-colors hover:bg-card/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-base"
                            >
                                {t("myProfile")}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (formQuery.isLoading) {
        return (
            <div className="mx-auto">
                <div className="container px-4 py-8">
                    <div className="flex w-full items-center justify-between pb-10">
                        <Skeleton className="h-8 w-40" />
                        <Skeleton className="mx-4 h-0.5 flex-grow" />
                        <Skeleton className="h-8 w-40" />
                        <Skeleton className="mx-4 h-0.5 flex-grow" />
                        <Skeleton className="h-8 w-40" />
                    </div>
                    <div className="rounded-2xl border border-border bg-card shadow-card">
                        <Skeleton className="h-16 rounded-t-2xl" />
                        <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-2">
                            <Skeleton className="h-14 rounded-xl" />
                            <Skeleton className="h-14 rounded-xl" />
                            <Skeleton className="h-14 rounded-xl" />
                            <Skeleton className="h-14 rounded-xl" />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (formQuery.isError) {
        return (
            <div className="mx-auto">
                <div className="container px-4 py-8">
                    <div className="rounded-2xl border border-destructive/25 bg-destructive/10 p-6 text-center">
                        <p className="font-medium text-destructive">{t("failedToLoadForm")}</p>
                        <button
                            type="button"
                            onClick={() => formQuery.refetch()}
                            className="primaryBg mt-4 rounded-xl px-6 py-2 text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            {t("retry")}
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (fields.length === 0) {
        return (
            <div className="mx-auto">
                <div className="container px-4 py-8">
                    <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-card">
                        <p className="font-medium text-muted-foreground">{t("noFormFieldsAvailable")}</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto rounded-2xl border border-border bg-card shadow-card">
            <div className="rounded-t-2xl border-b border-border bg-card p-6">
                <h2 className="text-lg font-bold text-foreground">{t("userVerificationFormTitle")}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{t("userVerificationFormDescription")}</p>
            </div>
            <div className="container px-4 py-8">

                <div className="grid grid-cols-1 gap-4 p-4 sm:p-6 lg:grid-cols-2">
                    {fields
                        .filter((field) => {
                            const valuesById = {};
                            fields.forEach((f) => {
                                valuesById[f.id] = formData[f.name];
                            });
                            return isVerificationFieldVisible(field, valuesById);
                        })
                        .map((field) => (
                            <div
                                key={field.name}
                                className={
                                    field.type === "radio" ||
                                    field.type === "checkbox" ||
                                    field.field_width === "full"
                                        ? "lg:col-span-2"
                                        : ""
                                }
                            >
                                {renderField(field)}
                                {field.help_text && (
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {field.help_text}
                                    </p>
                                )}
                            </div>
                        ))}
                </div>

                <div className="mt-8 flex flex-row justify-center gap-4 md:me-4 md:justify-end">
                    <button
                        type="button"
                        onClick={() => router.push(`/user/profile?lang=${lang || "en"}`)}
                        className="flex h-12 items-center gap-2 rounded-xl border border-border bg-card px-6 py-3 text-sm font-bold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {t("cancel")}
                    </button>

                    <button
                        type="button"
                        onClick={async () => {
                            if (!validateFields()) return;
                            await handleSubmit();
                        }}
                        disabled={isSubmitting}
                        className={`primaryBg flex h-12 items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-white transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:px-6 md:py-3 ${isSubmitting ? "cursor-not-allowed opacity-50" : "hover:opacity-90"}`}
                    >
                        {isSubmitting ? t("processing") : t("submit")}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UserVerificationForm;