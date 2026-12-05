"use client";
import { useRef } from "react";
import { FiImage, FiPlus, FiUpload, FiX } from "react-icons/fi";
import ImageWithPlaceholder from "@/components/image-with-placeholder/ImageWithPlaceholder";
import { useTranslation } from "@/components/context/TranslationContext";
import { EditPill } from "./PreviewCard";

const HeroImage = ({ src, onEdit }) => {
    const t = useTranslation();
    return (
        <div className="relative w-full h-48 sm:h-64 lg:h-80 rounded-2xl overflow-hidden bg-muted">
            <ImageWithPlaceholder src={src} alt={t("titleImage")} fill className="object-cover" />
            <EditPill onClick={onEdit} label={`${t("edit")} ${t("titleImage")}`} className="absolute top-3 end-3 z-10 bg-card shadow-card border border-border" />
            <span className="absolute bottom-3 start-3 z-10 rounded-full bg-black/60 text-white px-2.5 py-1 text-xs font-semibold">
                {t("titleImage")}
            </span>
        </div>
    );
};

// Same formats the gallery dropzone accepts
const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";

const HeroEmpty = ({ onEdit, onAddFile }) => {
    const t = useTranslation();
    const inputRef = useRef(null);

    // Opens the file picker straight away; without a file handler it falls back to the media editor
    const handleChooseClick = () => {
        if (!onAddFile) {
            onEdit?.();
            return;
        }
        inputRef.current?.click();
    };

    const handleFileChange = (event) => {
        const file = event.target.files?.[0];
        // Reset so picking the same file again still fires a change
        event.target.value = "";
        if (file) onAddFile(file);
    };

    return (
        <div className="w-full min-h-56 sm:min-h-64 lg:min-h-72 rounded-2xl border-2 border-dashed border-primary/50 bg-card flex flex-col items-center justify-center gap-2 sm:gap-3 p-4 sm:p-6 text-center">
            <span className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <FiImage className="w-6 h-6 sm:w-7 sm:h-7" aria-hidden="true" />
            </span>
            <span className="text-foreground text-base sm:text-lg font-bold">{t("addTitleImage")}</span>
            <span className="text-muted-foreground text-xs sm:text-sm max-w-xs">{t("aiTitleImageHint")}</span>
            <button
                type="button"
                onClick={handleChooseClick}
                className="mt-1 inline-flex items-center gap-2 bg-primary text-primary-foreground rounded-xl px-4 h-10 text-sm font-semibold hover:bg-primary/90 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                <FiUpload className="w-4 h-4" aria-hidden="true" />
                <span>{t("chooseImage")}</span>
            </button>
            <input ref={inputRef} type="file" accept={IMAGE_ACCEPT} className="hidden" onChange={handleFileChange} aria-hidden="true" tabIndex={-1} />
        </div>
    );
};

const PreviewHero = ({ titleImageUrl, galleryUrls = [], onEditTitle, onAddTitleFile, onEditGallery, onAddGalleryFiles, onRemoveGallery }) => {
    const t = useTranslation();
    const galleryInputRef = useRef(null);

    // The + tile opens the file picker straight away; without a file handler it falls back to the media editor
    const handleGalleryClick = () => {
        if (!onAddGalleryFiles) {
            onEditGallery?.();
            return;
        }
        galleryInputRef.current?.click();
    };

    const handleGalleryFiles = (event) => {
        const files = Array.from(event.target.files || []);
        // Reset so picking the same file again still fires a change
        event.target.value = "";
        if (files.length > 0) onAddGalleryFiles(files);
    };

    return (
        <div className="flex flex-col gap-3">
            {titleImageUrl ? <HeroImage src={titleImageUrl} onEdit={onEditTitle} /> : <HeroEmpty onEdit={onEditTitle} onAddFile={onAddTitleFile} />}
            <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                <button
                    type="button"
                    onClick={handleGalleryClick}
                    className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-xl border border-dashed border-border bg-card text-foreground flex flex-col items-center justify-center gap-1 text-xs font-bold cursor-pointer hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <FiPlus className="w-5 h-5" aria-hidden="true" />
                    <span>{t("addGallery")}</span>
                </button>
                <input ref={galleryInputRef} type="file" accept={IMAGE_ACCEPT} multiple className="hidden" onChange={handleGalleryFiles} aria-hidden="true" tabIndex={-1} />
                {galleryUrls.map((url, index) => (
                    <div key={`${url}-${index}`} className="relative w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-xl overflow-hidden bg-muted">
                        <ImageWithPlaceholder src={url} alt={`${t("galleryImage")} ${index + 1}`} fill className="object-cover" />
                        <button
                            type="button"
                            onClick={() => onRemoveGallery(index)}
                            aria-label={`${t("remove")} ${t("galleryImage")} ${index + 1}`}
                            className="absolute top-1 end-1 z-10 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/75 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <FiX className="w-4 h-4" aria-hidden="true" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PreviewHero;
