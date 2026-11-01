import { useState, useEffect } from "react";
import PhoneInput from "react-phone-input-2";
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
                        name: field.name,
                        value: acceptedFiles[0]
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
                className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors ${isDragActive ? "border-primary bg-primary/5" : "border-gray-200 hover:border-primary"
                    }`}
            >
                <input {...getInputProps()} />
                <BiCloudUpload className="w-10 h-10 text-gray-400 mb-2" />
                <p className="text-sm font-medium text-gray-700 text-center">
                    {t("dragAndDrop") || "Drag and drop your file here, or click to browse"}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                    {t("fileSupport") || "Supports JPG, PNG, WEBP, PDF up to 3MB"}
                </p>
            </div>

            {value && (
                <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-100 rounded-lg">
                    <div className="flex items-center gap-3 overflow-hidden">
                        {previewUrl && !isPdf ? (
                            <div className="relative w-10 h-10 rounded overflow-hidden shrink-0">
                                <ImageWithPlaceholder
                                    src={previewUrl}
                                    alt="Preview"
                                    fill
                                    className="object-cover"
                                />
                            </div>
                        ) : (
                            <div className="w-10 h-10 bg-primary/10 text-primary rounded flex items-center justify-center font-bold text-xs shrink-0">
                                {isPdf ? 'PDF' : 'FILE'}
                            </div>
                        )}
                        <span className="text-sm font-medium text-gray-700 truncate">
                            {value instanceof File ? truncate(value.name, 25) : truncate(value, 25)}
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={() => onChange({ target: { name: field.name, value: null } })}
                        className="text-gray-400 hover:text-red-500 p-1"
                        aria-label="Remove file"
                    >
                        <FaTimes className="w-4 h-4" />
                    </button>
                </div>
            )}
        </div>
    );
};

const DynamicFormStep = ({ section, formData, errors, onChange }) => {
    const t = useTranslation();

    if (!section?.agency_verification_forms?.length) {
        return null;
    }

    return (
        <div className="flex flex-col gap-6">
            <div className="border-b pb-4">
                <h2 className="text-xl font-bold brandColor">{section.translated_name || section.name}</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {section.agency_verification_forms.map((field) => {
                    const fieldName = `field_${field.id}`;
                    const value = formData[fieldName];
                    const error = errors[fieldName];
                    const isRequired = field.is_required || false;

                    switch (field.field_type) {
                        case 'text':
                            return (
                                <div key={field.id} className="flex flex-col gap-2">
                                    <label className="text-sm font-medium text-gray-700">
                                        {field.translated_name || field.name}
                                        {isRequired && <span className="text-red-500 ml-1">*</span>}
                                    </label>
                                    <input
                                        type="text"
                                        name={fieldName}
                                        value={value || ''}
                                        onChange={onChange}
                                        placeholder={`Enter ${field.translated_name || field.name}`}
                                        className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-1 focus:ring-primary ${error ? 'border-red-500' : 'border-gray-200'}`}
                                    />
                                    {error && <span className="text-xs text-red-500">{error}</span>}
                                </div>
                            );

                        case 'textarea':
                            return (
                                <div key={field.id} className="flex flex-col gap-2 md:col-span-2">
                                    <label className="text-sm font-medium text-gray-700">
                                        {field.translated_name || field.name}
                                        {isRequired && <span className="text-red-500 ml-1">*</span>}
                                    </label>
                                    <textarea
                                        name={fieldName}
                                        value={value || ''}
                                        onChange={onChange}
                                        rows={3}
                                        placeholder={`Enter ${field.translated_name || field.name}`}
                                        className={`w-full px-4 py-2.5 rounded-lg border text-sm focus:outline-none focus:ring-1 focus:ring-primary ${error ? 'border-red-500' : 'border-gray-200'}`}
                                    />
                                    {error && <span className="text-xs text-red-500">{error}</span>}
                                </div>
                            );

                        case 'dropdown':
                            return (
                                <div key={field.id} className="flex flex-col gap-2">
                                    <label className="text-sm font-medium text-gray-700">
                                        {field.translated_name || field.name}
                                        {isRequired && <span className="text-red-500 ml-1">*</span>}
                                    </label>
                                    <Select
                                        value={value || ''}
                                        onValueChange={(val) => onChange({ target: { name: fieldName, value: val } })}
                                    >
                                        <SelectTrigger className={`w-full ${error ? 'border-red-500' : ''}`}>
                                            <SelectValue placeholder={`Select ${field.translated_name || field.name}`} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {field.form_fields_values?.map((opt) => (
                                                <SelectItem key={opt.id} value={opt.value}>
                                                    {opt.translated_value || opt.value}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {error && <span className="text-xs text-red-500">{error}</span>}
                                </div>
                            );

                        case 'file':
                            return (
                                <div key={field.id} className="flex flex-col gap-2 md:col-span-2">
                                    <label className="text-sm font-medium text-gray-700">
                                        {field.translated_name || field.name}
                                        {isRequired && <span className="text-red-500 ml-1">*</span>}
                                    </label>
                                    <DropzoneField
                                        field={{ name: fieldName }}
                                        value={value}
                                        onChange={onChange}
                                        t={t}
                                    />
                                    {error && <span className="text-xs text-red-500">{error}</span>}
                                </div>
                            );

                        default:
                            return (
                                <div key={field.id} className="flex flex-col gap-2">
                                    <label className="text-sm font-medium text-gray-700">
                                        {field.translated_name || field.name}
                                    </label>
                                    <input
                                        type="text"
                                        name={fieldName}
                                        value={value || ''}
                                        onChange={onChange}
                                        className="w-full px-4 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none"
                                    />
                                </div>
                            );
                    }
                })}
            </div>
        </div>
    );
};

export default DynamicFormStep;

