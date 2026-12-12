import { useState, useEffect } from "react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { BiCloudUpload } from "react-icons/bi";
import { FiCheck } from "react-icons/fi";
import { FaTimes } from 'react-icons/fa';
import { useDropzone } from 'react-dropzone';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { truncate } from '@/utils/helperFunction';
import { useTranslation } from '../context/TranslationContext';
import toast from "react-hot-toast";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";

const DropzoneField = ({ field, value, onChange, t }) => {
    const [previewUrl, setPreviewUrl] = useState(null);

    useEffect(() => {
        if (!value) {
            setPreviewUrl(null);
            return;
        }

        if (typeof value === 'string') {
            setPreviewUrl(value); // It's an existing URL from API
        } else if (value instanceof File) {
            const objectUrl = URL.createObjectURL(value);
            setPreviewUrl(objectUrl);
            return () => URL.revokeObjectURL(objectUrl);
        }
    }, [value]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        accept: {
            'image/webp': ['.webp'],
            'image/avif': ['.avif'],
            'image/jpeg': ['.jpeg', '.jpg'],
            'image/png': ['.png'],
            'application/pdf': ['.pdf']
        },
        multiple: false,
        onDrop: (acceptedFiles) => {
            if (acceptedFiles?.length > 0) {
                onChange({
                    target: {
                        name: field.formKey || field.name,
                        files: acceptedFiles
                    }
                });
            }
        },
        onDropRejected: () => {
            toast.error(t("becomeBuilderFileInputError"));
        }
    });

    const isPdf = previewUrl?.toLowerCase().endsWith('.pdf') || (value instanceof File && value.type === 'application/pdf');

    const fieldKey = field.formKey || field.name;

    return (
        <div className="flex flex-col gap-2 w-full " key={fieldKey}>
            <label className="text-md font-medium text-foreground">
                {field.label} {field.required && <span className="text-destructive">*</span>}
            </label>
            <div
                {...getRootProps()}
                className={`w-full min-h-36 gap-2 bg-background border border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-colors duration-200 relative overflow-hidden ${isDragActive ? 'border-primary bg-primary/5 border-2' : 'border-border hover:bg-muted/50'}`}
            >
                <input {...getInputProps()} required={field.required && !value} />
                {previewUrl ? (
                    isPdf ? (
                        <div className="relative flex flex-col items-center justify-center p-4 h-full w-full">
                            <div className='bg-card primaryColor p-3.5 rounded-xl border border-border shadow-soft-sm'>
                                <BiCloudUpload className="w-7 h-7" />
                            </div>
                            <span className="text-sm font-medium text-foreground mt-2 truncate w-full text-center px-4">{value?.name || "Existing PDF File"}</span>
                            <span className="text-xs primaryColor font-medium mt-1 underline">{t("clickOrDragToChange")}</span>
                            <button
                                className="absolute top-2 end-2 bg-foreground text-background rounded-full p-1 hover:opacity-80 z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    onChange({ target: { name: fieldKey, files: [] } });
                                }}
                            >
                                <FaTimes size={14} />
                            </button>
                        </div>
                    ) : (
                        <div className="relative">
                            <ImageWithPlaceholder src={previewUrl} alt="Preview" className="w-full h-36 object-contain p-2" />
                            <button
                                className="absolute top-2 end-2 bg-foreground text-background rounded-full p-1 hover:opacity-80 z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    onChange({ target: { name: fieldKey, files: [] } });
                                }}
                            >
                                <FaTimes size={14} />
                            </button>
                        </div>
                    )
                ) : (
                    <div className="py-6 flex flex-col items-center justify-center w-full">
                        <div className='bg-card primaryColor p-3.5 rounded-xl border border-border shadow-soft-sm mb-3'>
                            <BiCloudUpload className="w-7 h-7" />
                        </div>
                        <div className="text-center text-foreground text-sm font-medium">
                            {isDragActive ? (
                                <span>{t("dropFiles")}</span>
                            ) : (
                                <span>
                                    {t("dragDrop")}{" "}
                                    <span className="underline primaryColor">{t("browse")}</span>
                                </span>
                            )}
                        </div>
                        <span className="text-xs text-muted-foreground text-center px-4 max-w-[300px] mt-1">{field.placeholder}</span>
                    </div>
                )}
            </div>
            {value && !previewUrl && (
                <span className="text-xs primaryColor mt-1 truncate">{t("fileSelected")}: {value?.name || "Existing file"}</span>
            )}
        </div>
    );
};

const ErrorMessage = ({ error }) =>
    error ? <p className="text-destructive text-xs mt-1">{error}</p> : null;

const DynamicFormStep = ({ stepData, formData, errors = {}, handleInputChange, handlePhoneChange, handleFileChange, handleToggleChange }) => {

    const t = useTranslation()

    const renderField = (field) => {
        const fieldKey = field.formKey || field.name;
        switch (field.type) {
            case 'text':
            case 'email':
                return (
                    <div className="flex flex-col gap-2 w-full" key={fieldKey}>
                        <label className="text-md font-medium text-foreground">
                            {field.label} {field.required && <span className="text-destructive">*</span>}
                        </label>
                        <input
                            type={field.type}
                            name={fieldKey}
                            value={formData[fieldKey] || ''}
                            onChange={handleInputChange}
                            placeholder={field.placeholder}
                            className={`w-full bg-background text-foreground placeholder:text-muted-foreground rounded-xl px-4 text-md h-14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${errors[fieldKey] ? 'border-2 border-destructive' : 'border border-input'}`}
                        />
                        <ErrorMessage error={errors[fieldKey]} />
                    </div>
                );
            case 'number':
                return (
                    <div className="flex flex-col gap-2 w-full" key={fieldKey}>
                        <label className="text-md font-medium text-foreground">
                            {field.label} {field.required && <span className="text-destructive">*</span>}
                        </label>
                        <input
                            type="number"
                            name={fieldKey}
                            value={formData[fieldKey] || ''}
                            onChange={handleInputChange}
                            placeholder={field.placeholder}
                            className={`w-full bg-background text-foreground placeholder:text-muted-foreground rounded-xl px-4 text-md h-[56px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${errors[fieldKey] ? 'border-2 border-destructive' : 'border border-input'}`}
                        />
                        <ErrorMessage error={errors[fieldKey]} />
                    </div>
                );
            case 'textarea':
                return (
                    <div className="flex flex-col gap-2 w-full" key={fieldKey}>
                        <label className="text-md font-medium text-foreground">
                            {field.label} {field.required && <span className="text-destructive">*</span>}
                        </label>
                        <textarea
                            name={fieldKey}
                            value={formData[fieldKey] || ''}
                            onChange={handleInputChange}
                            placeholder={field.placeholder}
                            rows={4}
                            className={`w-full bg-background text-foreground placeholder:text-muted-foreground rounded-xl p-4 text-md resize-none h-32 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${errors[fieldKey] ? 'border-2 border-destructive' : 'border border-input'}`}
                        />
                        <ErrorMessage error={errors[fieldKey]} />
                    </div>
                );
            case 'phone':
                return (
                    <div className="flex flex-col gap-2 w-full" key={fieldKey}>
                        <label className="text-md font-medium text-foreground">
                            {field.label} {field.required && <span className="text-destructive">*</span>}
                        </label>
                        <PhoneInput
                            country={process.env.NEXT_PUBLIC_DEFAULT_COUNTRY?.toLowerCase()}
                            enableAreaCodes={true}
                            inputProps={{ name: fieldKey }}
                            enableSearch={true}
                            searchPlaceholder={t("search")}
                            value={formData[fieldKey]}
                            onChange={(val) => handlePhoneChange(fieldKey, val)}
                            containerClass="w-full"
                            inputClass={`!bg-background !text-foreground !w-full !rounded-xl !h-14 !border !outline-none !ps-14 !pe-4 !text-sm ${errors[fieldKey] ? '!border-destructive' : '!border-input'}`}
                            dropdownClass="!bg-card !text-foreground"
                            buttonClass="!bg-transparent !w-12 !h-14 !rounded-s-xl !border-none"
                        />
                        <ErrorMessage error={errors[fieldKey]} />
                    </div>
                );
            case 'location':
                return (
                    <div className="flex flex-col gap-2 w-full" key={fieldKey}>
                        <label className="text-md font-medium text-foreground">
                            {field.label} {field.required && <span className="text-destructive">*</span>}
                        </label>
                        <div className="flex items-center gap-2 w-full">
                            <input
                                type="text"
                                name={fieldKey}
                                value={formData[fieldKey] || ''}
                                onChange={handleInputChange}
                                placeholder={field.placeholder}
                                className={`flex-1 bg-background text-foreground placeholder:text-muted-foreground rounded-xl px-4 text-md h-14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${errors[fieldKey] ? 'border-2 border-destructive' : 'border border-input'}`}
                            />
                            <button type="button" className="w-14 h-14 flex items-center justify-center rounded-xl border border-input bg-background hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-muted-foreground">
                                    <path d="M12 21C16 16.8 19 12.8 19 9C19 5.13401 15.866 2 12 2C8.13401 2 5 5.13401 5 9C5 12.8 8 16.8 12 21Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    <path d="M12 12C13.6569 12 15 10.6569 15 9C15 7.34315 13.6569 6 12 6C10.3431 6 9 7.34315 9 9C9 10.6569 10.3431 12 12 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </button>
                        </div>
                        <ErrorMessage error={errors[fieldKey]} />
                    </div>
                );
            case 'dropdown':
                return (
                    <div className="flex flex-col gap-2 w-full" key={fieldKey}>
                        <label className="text-md font-medium text-foreground">
                            {field.label} {field.required && <span className="text-destructive">*</span>}
                        </label>
                        <Select
                            value={field.form_fields_values?.find((opt) => opt.value == formData[fieldKey])?.translated_value || ""}
                            onValueChange={(value) => {
                                const syntheticEvent = {
                                    target: {
                                        name: fieldKey,
                                        value: field.form_fields_values?.find((opt) => opt.translated_value == value)?.value,
                                        type: 'select'
                                    }
                                };
                                handleInputChange(syntheticEvent);
                            }}
                        >
                            <SelectTrigger className={`w-full bg-background text-foreground rounded-xl px-4 text-md h-14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${errors[fieldKey] ? 'border-2 border-destructive' : 'border border-input'}`}>
                                <SelectValue
                                    placeholder={
                                        <span className="max-w-md overflow-hidden text-ellipsis whitespace-nowrap">
                                            {field.placeholder || `Select ${field.label}`}
                                        </span>
                                    }
                                >
                                    {formData[fieldKey] ? (
                                        <span className="max-w-md overflow-hidden text-ellipsis whitespace-nowrap">
                                            {truncate(field.form_fields_values?.find((opt) => opt.value == formData[fieldKey])?.translated_value || "", 30)}
                                        </span>
                                    ) : null}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent className="max-w-md focus:outline-none bg-card border-border">
                                {field.form_fields_values &&
                                    field.form_fields_values.map((option) => (
                                        <SelectItem
                                            key={option.id}
                                            value={field.form_fields_values?.find((opt) => opt.id == option.id)?.translated_value || ""}
                                            className="max-w-md overflow-hidden text-ellipsis whitespace-nowrap cursor-pointer hover:bg-muted"
                                            title={option.value}
                                        >
                                            <span className="max-w-md overflow-hidden text-ellipsis whitespace-nowrap text-sm">
                                                {truncate(option.translated_value, 30)}
                                            </span>
                                        </SelectItem>
                                    ))}
                            </SelectContent>
                        </Select>
                        <ErrorMessage error={errors[fieldKey]} />
                    </div>
                );
            case 'radio':
                return (
                    <div className="flex flex-col gap-2 w-full" key={fieldKey}>
                        <label className="text-md font-medium text-foreground">
                            {field.label} {field.required && <span className="text-destructive">*</span>}
                        </label>
                        <div className={`flex flex-row flex-wrap gap-4 ${errors[fieldKey] ? 'p-2 border-2 border-destructive rounded-xl' : ''}`}>
                            {field.form_fields_values &&
                                field.form_fields_values.map((option, optionIndex) => {
                                    const isChecked = formData[fieldKey] === option.value;
                                    return (
                                        <div key={`radio_${option?.id}_${optionIndex}`} className='flex items-center max-w-full'>
                                            <input
                                                type="radio"
                                                id={`radio_${fieldKey}_${option?.id}_${optionIndex}`}
                                                name={fieldKey}
                                                className="hidden"
                                                value={option.value}
                                                checked={isChecked}
                                                onChange={handleInputChange}
                                            />
                                            <label
                                                htmlFor={`radio_${fieldKey}_${option?.id}_${optionIndex}`}
                                                className={`flex items-center gap-3 w-fit max-w-full min-h-14 px-4 bg-background border border-input rounded-xl cursor-pointer transition-colors hover:border-primary/50`}
                                            >
                                                <div className={`flex flex-shrink-0 items-center justify-center w-7 h-7 rounded-full border-2 ${isChecked ? 'border-primary' : 'border-muted-foreground bg-background'}`}>
                                                    {isChecked && <div className="w-5 h-5 rounded-full primaryBg" />}
                                                </div>
                                                <span className="flex-1 text-sm font-medium text-foreground whitespace-normal break-all min-w-0">{option.translated_value}</span>
                                            </label>
                                        </div>
                                    );
                                })}
                        </div>
                        <ErrorMessage error={errors[fieldKey]} />
                    </div>
                );
            case 'checkbox':
                return (
                    <div className="flex flex-col gap-2 w-full mt-2" key={fieldKey}>
                        <label className="text-md font-medium text-foreground">
                            {field.label} {field.required && <span className="text-destructive">*</span>}
                        </label>
                        <div className={`flex flex-row flex-wrap gap-4 ${errors[fieldKey] ? 'p-2 border-2 border-destructive rounded-xl' : ''}`}>
                            {field.form_fields_values &&
                                field.form_fields_values.map((option, optionIndex) => {
                                    const isChecked = (formData[fieldKey] || []).includes(option.value);
                                    return (
                                        <div key={`checkbox_${option?.id}_${optionIndex}`} className='flex items-center max-w-full'>
                                            <input
                                                type="checkbox"
                                                id={`checkbox_${fieldKey}_${option?.id}_${optionIndex}`}
                                                name={fieldKey}
                                                className="hidden"
                                                value={option.value}
                                                checked={isChecked}
                                                onChange={(e) => {
                                                    const syntheticEvent = {
                                                        target: {
                                                            name: fieldKey,
                                                            type: 'checkbox',
                                                            checked: e.target.checked,
                                                            value: option.value
                                                        }
                                                    };
                                                    handleToggleChange(syntheticEvent);
                                                }}
                                            />
                                            <label
                                                htmlFor={`checkbox_${fieldKey}_${option?.id}_${optionIndex}`}
                                                className={`flex items-center gap-3 w-fit max-w-full min-h-14 px-4 bg-background border border-input rounded-xl cursor-pointer transition-colors hover:border-primary/50`}
                                            >
                                                <div className={`flex flex-shrink-0 items-center justify-center w-5 h-5 rounded border-[1.5px] ${isChecked ? 'border-primary' : 'border-muted-foreground bg-background'}`}>
                                                    {isChecked && <FiCheck className="w-[19px] h-[18px] rounded-[3px] text-white primaryBg" strokeWidth={3} />}
                                                </div>
                                                <span className="flex-1 text-sm font-medium text-foreground whitespace-normal break-all min-w-0">{option.translated_value}</span>
                                            </label>
                                        </div>
                                    );
                                })}
                        </div>
                        <ErrorMessage error={errors[fieldKey]} />
                    </div>
                );
            case 'file':
                return (
                    <DropzoneField
                        key={fieldKey}
                        field={field}
                        value={formData[fieldKey]}
                        onChange={handleFileChange}
                        t={t}
                    />
                );
            case 'toggle':
                return (
                    <div className="flex flex-col w-full" key={fieldKey}>
                        <div className="flex items-center justify-between w-full h-16 bg-background rounded-xl px-4 border border-border">
                            <span className="text-md font-medium text-foreground">{field.label}</span>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    name={fieldKey}
                                    checked={formData[fieldKey] || false}
                                    onChange={handleToggleChange}
                                    className="sr-only peer"
                                />
                                <div className="w-11 h-6 bg-muted rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:start-0.5 after:bg-card after:border-border after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:primaryBg"></div>
                            </label>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6 w-full p-3 md:p-6">
            {stepData.fields.map((field) => {
                const fieldKey = field.formKey || field.name;
                return (
                    <div
                        key={fieldKey}
                        className={`${field.type === 'toggle' || field.type === 'textarea' ? 'col-span-1 md:col-span-2' : ''} ${field.type === 'radio' || field.type === 'checkbox' ? 'col-span-1 ' : ''}`}
                    >
                        {renderField(field)}
                    </div>
                );
            })}

            {/* Conditional Rendering for nested data structures (like social media links when toggled) */}
            {stepData.socialMedia && formData['socialLinksToggle'] && (
                <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
                    {stepData.socialMedia.map(renderField)}
                </div>
            )}
        </div>
    );
};

export default DynamicFormStep;
