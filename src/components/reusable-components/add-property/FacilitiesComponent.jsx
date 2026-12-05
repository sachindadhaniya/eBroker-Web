import { useState, useEffect, useCallback, useMemo } from 'react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { useTranslation } from '@/components/context/TranslationContext'
import { FaDownload, FaFile, FaCloudUploadAlt } from 'react-icons/fa'
import { FaX } from 'react-icons/fa6'
import { HiOutlineSquares2X2 } from 'react-icons/hi2'
import { RiFileUploadLine } from 'react-icons/ri'
import toast from 'react-hot-toast'
import { useDropzone } from 'react-dropzone'
import ImageWithPlaceholder from '@/components/image-with-placeholder/ImageWithPlaceholder'
import { useSSRSafeIsRTL } from '@/hooks/useSSRSafeIsRTL';

const FacilitiesComponent = ({
    formData,
    setFormData,
    selectedCategory,
    categories,
    handleCheckRequiredFields,
    isEditing = false,
    hideFooter = false
}) => {
    const t = useTranslation()
    const isRtl = useSSRSafeIsRTL()
    const [uploadedFiles, setUploadedFiles] = useState({});

    const categoryData = useMemo(() => {
        if (!selectedCategory || !categories) return null;
        return categories.find(cat => cat.id === selectedCategory?.id) || null;
    }, [selectedCategory, categories]);

    const parameterTypes = useMemo(() => {
        if (!categoryData) return null;
        return typeof categoryData.parameter_types === "object"
            ? Object.values(categoryData.parameter_types)
            : categoryData.parameter_types;
    }, [categoryData]);

    useEffect(() => {
        // Check for existing file values in formData and set in uploadedFiles
        if (isEditing && parameterTypes && Object.keys(formData || {}).length > 0) {
            const fileParams = (parameterTypes || []).filter(param => param.type_of_parameter === 'file');

            const existingFiles = {};
            fileParams.forEach(param => {
                const fileValue = formData[param.id];
                if (fileValue && typeof fileValue === 'string' && (fileValue.startsWith('http') || fileValue.startsWith('/'))) {
                    // If it's a URL, it's an existing file
                    existingFiles[param.id] = {
                        name: fileValue.split('/').pop(),
                        type: fileValue.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? 'image/jpeg' : 'application/octet-stream',
                        size: 0,
                        isExisting: true,
                        url: fileValue
                    };
                }
            });

            if (Object.keys(existingFiles).length > 0) {
                setUploadedFiles(prev => ({
                    ...prev,
                    ...existingFiles
                }));
            }
        }
    }, [parameterTypes, formData, isEditing]);

    const handleInputChange = (e, parameter) => {
        const { name, value, type, checked, files } = e.target;

        if (type === "file") {
            const file = files?.[0];
            if (!file) return;

            const maxSize = 3 * 1024 * 1024; // 3MB

            if (file.size > maxSize) {
                toast.error(t("fileSizeExceeded3MB"));
                // Clear the input value to prevent upload
                e.target.value = '';
                return;
            }

            // Handle file input for valid files
            setUploadedFiles(prev => ({
                ...prev,
                [parameter.id]: file
            }));
            setFormData(prev => ({
                ...prev,
                [parameter.id]: file
            }));
            return;
        }

        if (type === "number" && (value < 0 || parseFloat(value) < 0 || isNaN(value))) {
            setFormData(prev => ({
                ...prev,
                [name]: 0
            }));
            return;
        }

        if (type === "checkbox") {
            // Handle checkbox inputs (multiple values)
            let currentValues = formData[name] || [];

            // Convert comma-separated string to array if needed
            if (typeof currentValues === 'string' && currentValues?.includes(",")) {
                currentValues = currentValues?.split(",");
            }

            // Ensure currentValues is always an array
            if (!Array.isArray(currentValues)) {
                currentValues = currentValues ? [currentValues] : [];
            }

            // Add or remove the value
            const updatedValues = checked
                ? [...currentValues, value]
                : currentValues.filter(val => val !== value);

            // If array is empty after unchecking, remove the field entirely
            if (updatedValues.length === 0) {
                setFormData(prev => {
                    const updated = { ...prev };
                    delete updated[name];
                    return updated;
                });
            } else {
                setFormData(prev => ({
                    ...prev,
                    [name]: updatedValues
                }));
            }
        } else {
            // Handle other input types
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleRemoveFile = (parameterId) => {
        // Clear the file input value
        const fileInput = document.getElementById(parameterId);
        if (fileInput) {
            fileInput.value = '';
        }

        setUploadedFiles(prev => {
            const updated = { ...prev };
            delete updated[parameterId];
            return updated;
        });

        setFormData(prev => {
            const updated = { ...prev };
            delete updated[parameterId];
            return updated;
        });
    };

    // Handle file drop via dropzone
    const handleFileDrop = useCallback((acceptedFiles, parameter) => {
        if (acceptedFiles.length === 0) return;

        const file = acceptedFiles[0];
        const maxSize = 3 * 1024 * 1024; // 3MB

        if (file.size > maxSize) {
            toast.error(t("fileSizeExceeded3MB"));
            return;
        }

        // Handle file input for valid files
        setUploadedFiles(prev => ({
            ...prev,
            [parameter.id]: file
        }));

        setFormData(prev => ({
            ...prev,
            [parameter.id]: file
        }));
    }, [t, setFormData]);

    const getFileIcon = (file) => {
        if (file.type?.startsWith('image/') || (file.isExisting && file.url && /\.(jpg|jpeg|png|gif|webp)$/i.test(file.url))) {
            return <FaFile className="w-4 h-4 primaryColor" />;
        }
        return <FaFile className="w-4 h-4 primaryColor" />;
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 ' + t("bytes");
        const k = 1024;
        const sizes = [t("bytes"), t("kb"), t("mb")];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    if (!selectedCategory) {
        return (
            <div className="flex items-center justify-center p-8 rounded-2xl bg-card text-card-foreground border newBorderColor shadow-card">
                <p className="leadColor font-medium">{t("pleaseSelectACategory")}</p>
            </div>
        );
    }

    if (!categoryData) {
        return (
            <div className="flex items-center justify-center p-8 rounded-2xl bg-card text-card-foreground border newBorderColor shadow-card">
                <p className="leadColor font-medium">{t("categoryLoading")}</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6 w-full">
            <div className="w-full bg-card text-card-foreground rounded-2xl border newBorderColor shadow-card flex flex-col justify-start items-start overflow-hidden">
                {/* Header */}
                <div className="w-full p-3 sm:p-4 border-b newBorderColor flex items-center gap-3 sm:gap-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl primaryBgLight12 flex items-center justify-center shrink-0">
                        <HiOutlineSquares2X2 className="w-5 h-5 sm:w-6 sm:h-6 primaryColor" />
                    </div>
                    <div className="flex-1 flex flex-col justify-start items-start gap-0.5">
                        <h3 className="brandColor text-lg sm:text-xl font-bold leading-tight sm:leading-6">
                            {t("facilities")}
                        </h3>
                        <p className="leadColor text-sm sm:text-base font-medium leading-5 sm:leading-6">
                            {t("facilitiesHeaderDesc")}
                        </p>
                    </div>
                </div>

                {/* Form Fields Content */}
                <div className="w-full p-3 sm:p-4 md:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 items-start">
                    {parameterTypes && parameterTypes.map((parameter) => (
                        <div key={parameter.id} className="flex flex-col gap-2 w-full">
                            <div className="flex items-center gap-1 mb-1">
                                <label htmlFor={parameter.name} className="brandColor text-sm sm:text-base font-medium block">
                                    {parameter.translated_name || parameter.name}
                                </label>
                                {parameter.is_required === 1 && (
                                    <span className="redColor font-medium">*</span>
                                )}
                            </div>

                            {/* Render different input types based on parameter type */}
                            {parameter.type_of_parameter === "textbox" && (
                                <Input
                                    id={parameter.name}
                                    name={parameter.id}
                                    value={formData[parameter.id] || ""}
                                    onChange={(e) => handleInputChange(e, parameter)}
                                    required={parameter.is_required === 1}
                                    placeholder={parameter.translated_name || parameter.name}
                                    className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors"
                                />
                            )}

                            {parameter.type_of_parameter === "textarea" && (
                                <Textarea
                                    id={parameter.name}
                                    name={parameter.id}
                                    value={formData[parameter.id] || ""}
                                    onChange={(e) => handleInputChange(e, parameter)}
                                    required={parameter.is_required === 1}
                                    placeholder={parameter.translated_name || parameter.name}
                                    className="w-full min-h-[120px] p-4 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors resize-y"
                                />
                            )}

                            {parameter.type_of_parameter === "number" && (
                                <Input
                                    id={parameter.name}
                                    name={parameter.id}
                                    type="number"
                                    value={formData[parameter.id] || ""}
                                    onChange={(e) => handleInputChange(e, parameter)}
                                    required={parameter.is_required === 1}
                                    placeholder="0"
                                    onInput={(e) => {
                                        if (e.target.value < 0) {
                                            e.target.value = 0;
                                        }
                                    }}
                                    className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors"
                                />
                            )}

                            {parameter.type_of_parameter === "dropdown" && (
                                <Select
                                    dir={isRtl ? "rtl" : "ltr"}
                                    value={formData[parameter.id] || ""}
                                    onValueChange={(value) =>
                                        setFormData(prev => ({ ...prev, [parameter.id]: value }))
                                    }
                                >
                                    <SelectTrigger className="w-full h-12 px-4 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor focus:ring-0 focus:primaryBorderColor">
                                        <SelectValue placeholder={t("select")} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {parameter.translated_option_value && parameter.translated_option_value.map((option) => (
                                            <SelectItem key={option?.translated || option?.value} value={option?.value}>
                                                {option?.translated || option?.value}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}

                            {(parameter.type_of_parameter === "radiobutton" || parameter.type_of_parameter === "radiobox") && (
                                <div className="flex flex-wrap items-center gap-2">
                                    {parameter.translated_option_value && parameter.translated_option_value.map((option) => {
                                        const isSelected = formData[parameter.id] === option?.value;
                                        return (
                                            <label
                                                key={option?.id || option?.value}
                                                className={`px-4 py-2 rounded-xl border text-sm sm:text-base font-medium transition-colors cursor-pointer select-none ${
                                                    isSelected
                                                        ? "primaryBg border-transparent text-primary-foreground"
                                                        : "bg-background newBorderColor brandColor hover:bg-muted"
                                                }`}
                                            >
                                                <input
                                                    type="radio"
                                                    name={parameter.id}
                                                    value={option?.value}
                                                    checked={isSelected}
                                                    onChange={(e) => handleInputChange(e, parameter)}
                                                    className="sr-only"
                                                    required={parameter.is_required === 1}
                                                />
                                                {option?.translated || option?.value}
                                            </label>
                                        );
                                    })}
                                </div>
                            )}

                            {parameter.type_of_parameter === "checkbox" && (
                                <div className="flex flex-wrap items-center gap-2">
                                    {parameter.translated_option_value && parameter.translated_option_value.map((option, index) => {
                                        const isSelected = (formData[parameter.id] || []).includes(option?.value);
                                        return (
                                            <label
                                                key={`${parameter.id}_${index}`}
                                                className={`px-4 py-2 rounded-xl border text-sm sm:text-base font-medium transition-colors cursor-pointer select-none ${
                                                    isSelected
                                                        ? "primaryBg border-transparent text-primary-foreground"
                                                        : "bg-background newBorderColor brandColor hover:bg-muted"
                                                }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    name={parameter.id}
                                                    value={option?.value}
                                                    checked={isSelected}
                                                    onChange={(e) => handleInputChange(e, parameter)}
                                                    className="sr-only"
                                                />
                                                {option?.translated || option?.value}
                                            </label>
                                        );
                                    })}
                                </div>
                            )}

                            {parameter.type_of_parameter === "file" && (
                                <div className="space-y-2 w-full">
                                    {!uploadedFiles[parameter.id] ? (
                                        <FileDropZone
                                            parameter={parameter}
                                            onDrop={(acceptedFiles) => handleFileDrop(acceptedFiles, parameter)}
                                            required={parameter.is_required === 1}
                                            t={t}
                                        />
                                    ) : (
                                        <div className="flex items-center justify-between p-3 bg-background rounded-xl border newBorderColor">
                                            <div className="flex items-center gap-2 flex-1 min-w-0">
                                                {uploadedFiles[parameter.id].isExisting ? (
                                                    <>
                                                        {/\.(jpg|jpeg|png|gif|webp)$/i.test(uploadedFiles[parameter.id].url) ? (
                                                            <ImageWithPlaceholder
                                                                src={uploadedFiles[parameter.id].url}
                                                                alt="File preview"
                                                                className="w-10 h-10 object-cover rounded-lg"
                                                                width={40}
                                                                height={40}
                                                            />
                                                        ) : (
                                                            <FaFile className="w-4 h-4 primaryColor" />
                                                        )}
                                                    </>
                                                ) : (
                                                    getFileIcon(uploadedFiles[parameter.id])
                                                )}
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium brandColor truncate" title={uploadedFiles[parameter.id].name}>
                                                        {uploadedFiles[parameter.id].name}
                                                    </p>
                                                    {!uploadedFiles[parameter.id].isExisting && (
                                                        <p className="text-xs leadColor">
                                                            {formatFileSize(uploadedFiles[parameter.id].size)}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                {/* Preview Button for Images */}
                                                {((uploadedFiles[parameter.id].type && uploadedFiles[parameter.id].type.startsWith('image/')) ||
                                                    (uploadedFiles[parameter.id].isExisting && /\.(jpg|jpeg|png|gif|webp)$/i.test(uploadedFiles[parameter.id].url))) && (
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => {
                                                                const url = uploadedFiles[parameter.id].isExisting
                                                                    ? uploadedFiles[parameter.id].url
                                                                    : URL.createObjectURL(uploadedFiles[parameter.id]);
                                                                window.open(url, '_blank');
                                                            }}
                                                            aria-label={t("previewFile")}
                                                        >
                                                            <FaDownload className="w-4 h-4 primaryColor" />
                                                        </Button>
                                                    )}
                                                {/* Remove Button */}
                                                <button
                                                    type="button"
                                                    className="bg-black/80 hover:bg-black rounded-full p-1 text-white transition-colors cursor-pointer"
                                                    onClick={() => handleRemoveFile(parameter.id)}
                                                    aria-label={t("removeFile")}
                                                >
                                                    <FaX size={10} />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {!hideFooter && (
                <div className="flex justify-end mt-4">
                    <Button
                        onClick={() => handleCheckRequiredFields("facilities", "outdoorFacilities")}
                        className="px-10 py-5"
                    >
                        {isEditing ? t("save") : t("next")}
                    </Button>
                </div>
            )}
        </div>
    );
}

// File Dropzone Component
const FileDropZone = ({ parameter, onDrop, required, t }) => {
    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop: onDrop,
        accept: {
            'image/jpeg': ['.jpeg', '.jpg'],
            'image/png': ['.png'],
            'image/webp': ['.webp'],
            'image/gif': ['.gif'],
            'application/pdf': ['.pdf'],
            'application/msword': ['.doc'],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
            'text/plain': ['.txt']
        },
        multiple: false,
        maxFiles: 1,
        maxSize: 3 * 1024 * 1024, // 3MB
    });

    return (
        <div
            {...getRootProps()}
            className={`w-full primaryBackgroundBg border-[1.5px] border-dashed newBorderColor rounded-lg p-5 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors hover:border-neutral-400 min-h-[135px] ${
                isDragActive ? 'primaryBorderColor primaryBgLight08' : ''
            }`}
        >
            <input {...getInputProps()} id={parameter.name} name={parameter.id} required={required} aria-label={t("uploadFile")} />
            <RiFileUploadLine className="w-6 h-6 primaryColor shrink-0" />
            <p className="text-sm sm:text-base brandColor text-center select-none leading-tight">
                <span className="opacity-80">{t("dragAndDropOr")} </span>
                <span className="font-bold underline cursor-pointer">{t("browse")}</span>
            </p>
        </div>
    );
};

export default FacilitiesComponent