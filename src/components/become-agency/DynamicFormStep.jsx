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
            setPreviewUrl(value);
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
            toast.error(t("fileInputError") || "Only images and pdf files are allowed");
        }
    });

    const isPdf = (typeof value === 'string' && value.endsWith('.pdf')) ||
        (value instanceof File && value.type === 'application/pdf');

    return (
        <div className="flex flex-col gap-2">
            <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${isDragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary"
                    }`}
            >
                <input {...getInputProps()} />
                <BiCloudUpload className="w-10 h-10 text-muted-foreground mb-2" />
                <p className="text-sm font-medium text-foreground text-center">
                    {t("dragAndDrop") || "Drag and drop your file here, or click to browse"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                    {t("fileSupport") || "Supports JPG, PNG, WEBP, PDF up to 3MB"}
                </p>
            </div>

            {value && (
                <div className="flex items-center justify-between p-3 bg-muted border border-border rounded-xl">
                    <div className="flex items-center gap-3 overflow-hidden">
                        {previewUrl && !isPdf ? (
                            <div className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0">
                                <ImageWithPlaceholder
                                    src={previewUrl}
                                    alt="Preview"
                                    fill
                                    className="object-cover"
                                />
                            </div>
                        ) : (
                            <div className="w-10 h-10 bg-primary/10 text-primary rounded-lg flex items-center justify-center font-bold text-xs shrink-0">
                                {isPdf ? 'PDF' : 'FILE'}
                            </div>
                        )}
                        <span className="text-sm font-medium text-foreground truncate">
                            {value instanceof File ? truncate(value.name, 25) : truncate(value, 25)}
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={() => onChange({ target: { name: field.formKey || field.name, files: [] } })}
                        className="text-muted-foreground hover:text-destructive p-1 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        aria-label="Remove file"
                    >
                        <FaTimes className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    );
};

const DynamicFormStep = ({
    fields: propFields,
    section,
    formData = {},
    errors = {},
    onInputChange,
    onFileChange,
    onToggleChange,
    onChange,
}) => {
    const t = useTranslation();

    const resolvedFields = Array.isArray(propFields)
        ? propFields
        : Array.isArray(section?.agency_verification_forms)
            ? section.agency_verification_forms.map((f) => ({
                id: f.id,
                formKey: `field_${f.id}`,
                name: f.name,
                label: f.translated_name || f.name,
                type: f.field_type || 'text',
                placeholder: f.placeholder || `Enter ${f.translated_name || f.name}`,
                required: f.is_required === 1 || f.is_required === true || f.required === 1 || f.required === true,
                form_fields_values: f.form_fields_values || [],
            }))
            : [];

    if (resolvedFields.length === 0) {
        return null;
    }

    const handleTextChange = onInputChange || onChange;
    const handleFileUploadChange = onFileChange || onChange;
    const handleBoolChange = onToggleChange || onChange;

    return (
        <div className="flex flex-col gap-6">
            {section?.name && (
                <div className="border-b border-border pb-4">
                    <h2 className="text-xl font-bold text-foreground">{section.translated_name || section.name}</h2>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {resolvedFields.map((field) => {
                    const fieldName = field.formKey || field.name || `field_${field.id}`;
                    const fieldLabel = field.label || field.translated_name || field.name;
                    const fieldType = field.type || field.field_type || 'text';
                    const fieldPlaceholder = field.placeholder || `Enter ${fieldLabel}`;
                    const value = formData[fieldName];
                    const error = errors[fieldName];
                    const isRequired = field.required === true || field.required === 1 || field.is_required === true || field.is_required === 1;

                    switch (fieldType) {
                        case 'text':
                        case 'email':
                        case 'number':
                            return (
                                <div key={fieldName} className="flex flex-col gap-2">
                                    <label className="text-sm font-medium text-foreground">
                                        {fieldLabel}
                                        {isRequired && <span className="text-destructive ms-1">*</span>}
                                    </label>
                                    <input
                                        type={fieldType}
                                        name={fieldName}
                                        value={value || ''}
                                        onChange={handleTextChange}
                                        placeholder={fieldPlaceholder}
                                        className={`w-full px-4 py-2.5 rounded-xl border bg-background text-foreground placeholder:text-muted-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${error ? 'border-destructive' : 'border-input'}`}
                                    />
                                    {error && <span className="text-xs text-destructive">{error}</span>}
                                </div>
                            );

                        case 'phone':
                            return (
                                <div key={fieldName} className="flex flex-col gap-2">
                                    <label className="text-sm font-medium text-foreground">
                                        {fieldLabel}
                                        {isRequired && <span className="text-destructive ms-1">*</span>}
                                    </label>
                                    <PhoneInput
                                        country={process.env.NEXT_PUBLIC_DEFAULT_COUNTRY?.toLowerCase()}
                                        enableAreaCodes={true}
                                        inputProps={{ name: fieldName }}
                                        enableSearch={true}
                                        searchPlaceholder={t("search")}
                                        value={value || ''}
                                        onChange={(val) => handleTextChange?.({ target: { name: fieldName, value: val } })}
                                        containerClass="w-full"
                                        inputClass={`!bg-background !text-foreground !w-full !rounded-xl !h-11 !border !outline-none !ps-14 !pe-4 !text-sm ${error ? '!border-destructive' : '!border-input'}`}
                                        dropdownClass="!bg-card !text-foreground"
                                        buttonClass="!bg-transparent !w-12 !h-11 !rounded-s-xl !border-none"
                                    />
                                    {error && <span className="text-xs text-destructive">{error}</span>}
                                </div>
                            );

                        case 'textarea':
                            return (
                                <div key={fieldName} className="flex flex-col gap-2 md:col-span-2">
                                    <label className="text-sm font-medium text-foreground">
                                        {fieldLabel}
                                        {isRequired && <span className="text-destructive ms-1">*</span>}
                                    </label>
                                    <textarea
                                        name={fieldName}
                                        value={value || ''}
                                        onChange={handleTextChange}
                                        rows={3}
                                        placeholder={fieldPlaceholder}
                                        className={`w-full px-4 py-2.5 rounded-xl border bg-background text-foreground placeholder:text-muted-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${error ? 'border-destructive' : 'border-input'}`}
                                    />
                                    {error && <span className="text-xs text-destructive">{error}</span>}
                                </div>
                            );

                        case 'dropdown':
                            return (
                                <div key={fieldName} className="flex flex-col gap-2">
                                    <label className="text-sm font-medium text-foreground">
                                        {fieldLabel}
                                        {isRequired && <span className="text-destructive ms-1">*</span>}
                                    </label>
                                    <Select
                                        value={value || ''}
                                        onValueChange={(val) => handleTextChange?.({ target: { name: fieldName, value: val } })}
                                    >
                                        <SelectTrigger className={`w-full rounded-xl ${error ? 'border-destructive' : ''}`}>
                                            <SelectValue placeholder={`Select ${fieldLabel}`} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {field.form_fields_values?.map((opt) => (
                                                <SelectItem key={opt.id} value={opt.value}>
                                                    {opt.translated_value || opt.value}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {error && <span className="text-xs text-destructive">{error}</span>}
                                </div>
                            );

                        case 'radio':
                            return (
                                <div key={fieldName} className="flex flex-col gap-2 md:col-span-2">
                                    <label className="text-sm font-medium text-foreground">
                                        {fieldLabel}
                                        {isRequired && <span className="text-destructive ms-1">*</span>}
                                    </label>
                                    <div className={`flex flex-wrap gap-3 ${error ? 'p-2 border border-destructive rounded-xl' : ''}`}>
                                        {field.form_fields_values?.map((opt, idx) => {
                                            const isChecked = value === opt.value;
                                            return (
                                                <label
                                                    key={`radio_${opt?.id}_${idx}`}
                                                    className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border cursor-pointer text-sm ${isChecked ? 'border-primary bg-primary/5 text-foreground' : 'border-input bg-background text-foreground'}`}
                                                >
                                                    <input
                                                        type="radio"
                                                        name={fieldName}
                                                        value={opt.value}
                                                        checked={isChecked}
                                                        onChange={handleTextChange}
                                                        className="accent-primary"
                                                    />
                                                    <span>{opt.translated_value || opt.value}</span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                    {error && <span className="text-xs text-destructive">{error}</span>}
                                </div>
                            );

                        case 'checkbox':
                            return (
                                <div key={fieldName} className="flex flex-col gap-2 md:col-span-2">
                                    <label className="text-sm font-medium text-foreground">
                                        {fieldLabel}
                                        {isRequired && <span className="text-destructive ms-1">*</span>}
                                    </label>
                                    <div className={`flex flex-wrap gap-3 ${error ? 'p-2 border border-destructive rounded-xl' : ''}`}>
                                        {field.form_fields_values?.map((opt, idx) => {
                                            const isChecked = Array.isArray(value) && value.includes(opt.value);
                                            return (
                                                <label
                                                    key={`checkbox_${opt?.id}_${idx}`}
                                                    className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl border cursor-pointer text-sm ${isChecked ? 'border-primary bg-primary/5 text-foreground' : 'border-input bg-background text-foreground'}`}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        name={fieldName}
                                                        value={opt.value}
                                                        checked={isChecked}
                                                        onChange={(e) => handleBoolChange?.({
                                                            target: {
                                                                name: fieldName,
                                                                type: 'checkbox',
                                                                checked: e.target.checked,
                                                                value: opt.value,
                                                            }
                                                        })}
                                                        className="hidden"
                                                    />
                                                    <span className={`flex items-center justify-center w-4 h-4 rounded border ${isChecked ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground'}`}>
                                                        {isChecked && <FiCheck className="w-3 h-3" strokeWidth={3} />}
                                                    </span>
                                                    <span>{opt.translated_value || opt.value}</span>
                                                </label>
                                            );
                                        })}
                                    </div>
                                    {error && <span className="text-xs text-destructive">{error}</span>}
                                </div>
                            );

                        case 'file':
                            return (
                                <div key={fieldName} className="flex flex-col gap-2 md:col-span-2">
                                    <label className="text-sm font-medium text-foreground">
                                        {fieldLabel}
                                        {isRequired && <span className="text-destructive ms-1">*</span>}
                                    </label>
                                    <DropzoneField
                                        field={{ ...field, formKey: fieldName }}
                                        value={value}
                                        onChange={handleFileUploadChange}
                                        t={t}
                                    />
                                    {error && <span className="text-xs text-destructive">{error}</span>}
                                </div>
                            );

                        case 'toggle':
                            return (
                                <div key={fieldName} className="flex items-center justify-between p-4 rounded-xl border border-border bg-background md:col-span-2">
                                    <span className="text-sm font-medium text-foreground">
                                        {fieldLabel}
                                        {isRequired && <span className="text-destructive ms-1">*</span>}
                                    </span>
                                    <input
                                        type="checkbox"
                                        name={fieldName}
                                        checked={Boolean(value)}
                                        onChange={handleBoolChange}
                                        className="h-4 w-4 accent-primary"
                                    />
                                </div>
                            );

                        default:
                            return (
                                <div key={fieldName} className="flex flex-col gap-2">
                                    <label className="text-sm font-medium text-foreground">
                                        {fieldLabel}
                                        {isRequired && <span className="text-destructive ms-1">*</span>}
                                    </label>
                                    <input
                                        type="text"
                                        name={fieldName}
                                        value={value || ''}
                                        onChange={handleTextChange}
                                        placeholder={fieldPlaceholder}
                                        className={`w-full px-4 py-2.5 rounded-xl border bg-background text-foreground placeholder:text-muted-foreground text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${error ? 'border-destructive' : 'border-input'}`}
                                    />
                                    {error && <span className="text-xs text-destructive">{error}</span>}
                                </div>
                            );
                    }
                })}
            </div>
        </div>
    );
};

export default DynamicFormStep;

