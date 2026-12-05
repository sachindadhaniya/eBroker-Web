import { FaTimes } from 'react-icons/fa'
import { RiImageAddLine } from 'react-icons/ri'
import { HiOutlineDocumentText } from 'react-icons/hi2'
import { Label } from '@/components/ui/label'
import { useTranslation } from '@/components/context/TranslationContext'

const PropertyDocumentsFrame = ({
    mediaFormData,
    getDocumentRootProps,
    getDocumentInputProps,
    isDocumentDragActive,
    removeDocument,
}) => {
    const t = useTranslation();

    return (
        <div className="w-full bg-card text-card-foreground rounded-2xl border newBorderColor shadow-card flex flex-col justify-start items-start overflow-hidden">
            {/* Header */}
            <div className="w-full p-3 sm:p-4 border-b newBorderColor flex items-center gap-3 sm:gap-4">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl primaryBgLight12 flex items-center justify-center shrink-0">
                    <HiOutlineDocumentText className="w-5 h-5 sm:w-6 sm:h-6 primaryColor" />
                </div>
                <div className="flex-1 flex flex-col justify-start items-start gap-0.5">
                    <h3 className="brandColor text-lg sm:text-xl font-bold leading-tight sm:leading-6">
                        {t("documents")}
                    </h3>
                    <p className="leadColor text-sm sm:text-base font-medium leading-5 sm:leading-6">
                        {t("documentsDesc")}
                    </p>
                </div>
            </div>

            {/* Content */}
            <div className="w-full p-3 sm:p-4 md:p-6 flex flex-col gap-2 items-start">
                <div className="w-full md:w-[380px] flex flex-col gap-2">
                    <Label className="brandColor text-sm sm:text-base font-medium block">
                        {t("documentImage")}
                    </Label>

                    <div
                        {...getDocumentRootProps()}
                        className={`w-full primaryBackgroundBg border-[1.5px] border-dashed newBorderColor rounded-lg p-5 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors hover:border-neutral-400 min-h-[135px] ${
                            isDocumentDragActive ? 'primaryBorderColor primaryBgLight08' : ''
                        }`}
                    >
                        <input {...getDocumentInputProps()} />
                        <RiImageAddLine className="w-6 h-6 primaryColor shrink-0" />
                        <p className="text-sm sm:text-base brandColor text-center select-none leading-tight">
                            <span className="opacity-80">{t("dragAndDropOr")} </span>
                            <span className="font-bold underline cursor-pointer">{t("browse")}</span>
                        </p>
                    </div>

                    {mediaFormData.documents.length > 0 && (
                        <div className="w-full space-y-2 mt-2">
                            {mediaFormData.documents.map((file, index) => (
                                <div
                                    key={index}
                                    className="p-3 bg-background border newBorderColor rounded-xl flex items-center justify-between gap-3 w-full"
                                >
                                    <div className="flex items-center gap-2 overflow-hidden min-w-0">
                                        <HiOutlineDocumentText className="w-4 h-4 primaryColor shrink-0" />
                                        <span className="truncate text-sm font-medium brandColor">{file.name}</span>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <span className="text-xs leadColor">{file?.size && Math.round(file.size / 1024) + " KB"}</span>
                                        <button
                                            type="button"
                                            className="bg-black/80 hover:bg-black rounded-full p-1 text-white transition-colors cursor-pointer"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                removeDocument(index, file.id);
                                            }}
                                        >
                                            <FaTimes size={10} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default PropertyDocumentsFrame
