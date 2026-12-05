import React from 'react'
import Image from 'next/image'
import { FaTimes } from 'react-icons/fa'
import { RiImageAddLine } from 'react-icons/ri'
import { HiOutlinePhoto } from 'react-icons/hi2'
import { Label } from '@/components/ui/label'
import { useTranslation } from '@/components/context/TranslationContext'

const PropertyPhotosFrame = ({
    mediaFormData,
    getTitleImageRootProps,
    getTitleImageInputProps,
    isTitleImageDragActive,
    getGalleryRootProps,
    getGalleryInputProps,
    isGalleryDragActive,
    get3DImageRootProps,
    get3DImageInputProps,
    is3DImageDragActive,
    handleRemoveMedia,
    removeGalleryImage,
    getObjectUrl,
    titleImageUrls,
    galleryImageUrls,
    gallery3DUrls,
    show3dImage = true,
}) => {
    const t = useTranslation();

    return (
        <div className="w-full bg-card text-card-foreground shadow-card rounded-2xl border newBorderColor flex flex-col justify-start items-start overflow-hidden">
            {/* Header */}
            <div className="w-full p-3 sm:p-4 border-b newBorderColor flex items-center gap-3 sm:gap-4">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl primaryBgLight12 flex items-center justify-center shrink-0">
                    <HiOutlinePhoto className="w-5 h-5 sm:w-6 sm:h-6 primaryColor" />
                </div>
                <div className="flex-1 flex flex-col justify-start items-start gap-0.5">
                    <h3 className="brandColor text-lg sm:text-xl font-bold leading-tight sm:leading-6">
                        {t("photos")}
                    </h3>
                    <p className="leadColor text-sm sm:text-base font-medium leading-5 sm:leading-6">
                        {t("photosDesc")}
                    </p>
                </div>
            </div>

            {/* Content: Grid */}
            <div className={`w-full p-3 sm:p-4 md:p-6 grid grid-cols-1 ${show3dImage ? "md:grid-cols-3" : "md:grid-cols-2"} gap-4 sm:gap-6 items-start`}>
                {/* Column 1: Title Images (Required) */}
                <div className="flex flex-col gap-2 w-full">
                    <div className="flex items-center gap-1">
                        <Label className="brandColor text-sm sm:text-base font-medium block">
                            {t("titleImages")}
                        </Label>
                        <span className="redColor font-medium">*</span>
                    </div>

                    {mediaFormData.titleImages.length > 0 ? (
                        <div className="w-full space-y-2">
                            {mediaFormData.titleImages.map((file, index) => (
                                <div key={index} className="relative rounded-xl overflow-hidden w-full border newBorderColor">
                                    <Image
                                        height={160}
                                        width={240}
                                        src={getObjectUrl(file, titleImageUrls)}
                                        alt={`title-img-${index}`}
                                        className="w-full h-[150px] object-cover"
                                    />
                                    <button
                                        type="button"
                                        className="absolute top-2 end-2 bg-black/80 hover:bg-black rounded-full p-1.5 text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            handleRemoveMedia('titleImages', index);
                                        }}
                                    >
                                        <FaTimes size={12} />
                                    </button>
                                    <div className="absolute bottom-0 start-0 end-0 bg-black/60 text-white text-xs px-3 py-1.5 flex justify-between items-center">
                                        <span className="truncate max-w-[70%] font-medium">{file.name || t("file")}</span>
                                        <span>{file?.size && Math.round(file.size / 1024) + " KB"}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div
                            {...getTitleImageRootProps()}
                            className={`w-full primaryBackgroundBg border-[1.5px] border-dashed newBorderColor rounded-xl p-5 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors hover:border-primary/60 min-h-[135px] ${
                                isTitleImageDragActive ? 'primaryBorderColor primaryBgLight08' : ''
                            }`}
                        >
                            <input {...getTitleImageInputProps()} />
                            <RiImageAddLine className="w-6 h-6 primaryColor shrink-0" />
                            <p className="text-sm sm:text-base brandColor text-center select-none leading-tight">
                                <span className="opacity-80">{t("dragAndDropOr")} </span>
                                <span className="font-bold underline cursor-pointer">{t("browse")}</span>
                            </p>
                        </div>
                    )}
                </div>

                {/* Column 2: Gallery Images */}
                <div className="flex flex-col gap-2 w-full">
                    <Label className="brandColor text-sm sm:text-base font-medium block">
                        {t("galleryImages")}
                    </Label>

                    <div
                        {...getGalleryRootProps()}
                        className={`w-full primaryBackgroundBg border-[1.5px] border-dashed newBorderColor rounded-xl p-5 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors hover:border-primary/60 min-h-[135px] ${
                            isGalleryDragActive ? 'primaryBorderColor primaryBgLight08' : ''
                        }`}
                    >
                        <input {...getGalleryInputProps()} />
                        <RiImageAddLine className="w-6 h-6 primaryColor shrink-0" />
                        <p className="text-sm sm:text-base brandColor text-center select-none leading-tight">
                            <span className="opacity-80">{t("dragAndDropOr")} </span>
                            <span className="font-bold underline cursor-pointer">{t("browse")}</span>
                        </p>
                    </div>

                    {mediaFormData.galleryImages.length > 0 && (
                        <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
                            {mediaFormData.galleryImages.map((file, index) => (
                                <div key={index} className="relative rounded-xl overflow-hidden w-full aspect-square border newBorderColor">
                                    <Image
                                        fill
                                        src={getObjectUrl(file, galleryImageUrls)}
                                        alt={`gallery-img-${index}`}
                                        className="object-cover"
                                    />
                                    <button
                                        type="button"
                                        className="absolute top-1.5 end-1.5 bg-black/80 hover:bg-black rounded-full p-1.5 text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            removeGalleryImage(index, file.id);
                                        }}
                                    >
                                        <FaTimes size={12} />
                                    </button>
                                    <div className="absolute bottom-0 start-0 end-0 bg-black/60 text-white text-[10px] px-2 py-1">
                                        <span className="truncate block font-medium">{file.name || t("file")}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Column 3: 3D Image (Optional) */}
                {show3dImage && (
                    <div className="flex flex-col gap-2 w-full">
                        <Label className="brandColor text-sm sm:text-base font-medium block">
                            {t("image3D")}
                        </Label>

                        {mediaFormData.images3D.length > 0 ? (
                            <div className="w-full space-y-2">
                                {mediaFormData.images3D.map((file, index) => (
                                    <div key={index} className="relative rounded-xl overflow-hidden w-full border newBorderColor">
                                        <Image
                                            height={160}
                                            width={240}
                                            src={getObjectUrl(file, gallery3DUrls)}
                                            alt={`3d-img-${index}`}
                                            className="w-full h-[150px] object-cover"
                                        />
                                        <button
                                            type="button"
                                            className="absolute top-2 end-2 bg-black/80 hover:bg-black rounded-full p-1.5 text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                handleRemoveMedia('images3D', index);
                                            }}
                                        >
                                            <FaTimes size={12} />
                                        </button>
                                        <div className="absolute bottom-0 start-0 end-0 bg-black/60 text-white text-xs px-3 py-1.5 flex justify-between items-center">
                                            <span className="truncate max-w-[70%] font-medium">{file.name || t("file")}</span>
                                            <span>{file?.size && Math.round(file.size / 1024) + " KB"}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div
                                {...get3DImageRootProps()}
                                className={`w-full primaryBackgroundBg border-[1.5px] border-dashed newBorderColor rounded-xl p-5 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors hover:border-primary/60 min-h-[135px] ${
                                    is3DImageDragActive ? 'primaryBorderColor primaryBgLight08' : ''
                                }`}
                            >
                                <input {...get3DImageInputProps()} />
                                <RiImageAddLine className="w-6 h-6 primaryColor shrink-0" />
                                <p className="text-sm sm:text-base brandColor text-center select-none leading-tight">
                                    <span className="opacity-80">{t("dragAndDropOr")} </span>
                                    <span className="font-bold underline cursor-pointer">{t("browse")}</span>
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

export default PropertyPhotosFrame
