import React, { useMemo, useEffect } from "react";
import { FaTimes } from "react-icons/fa";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/components/context/TranslationContext";
import { useDropzone } from "react-dropzone";
import Image from "next/image";
import toast from "react-hot-toast";
import { HiOutlineMapPin, HiOutlineTrash, HiOutlinePlusCircle } from "react-icons/hi2";
import { RiImageAddLine } from "react-icons/ri";
import { FiTrendingUp } from "react-icons/fi";

// Single Floor Item Card
const FloorCard = ({
    floor,
    index,
    getOrdinal,
    handleFloorInputChange,
    onDropFloorImgs,
    removeFloorImgs,
    handleRemoveFloor,
    totalFloors,
    t
}) => {
    const activeFloorImageUrl = useMemo(() => {
        if (!floor.floorImage) return null;
        if (typeof floor.floorImage === 'string') return floor.floorImage;
        if (floor.floorImage.url && typeof floor.floorImage.url === 'string') return floor.floorImage.url;
        try {
            return URL.createObjectURL(floor.floorImage);
        } catch {
            return null;
        }
    }, [floor.floorImage]);

    useEffect(() => {
        return () => {
            if (activeFloorImageUrl && typeof floor.floorImage !== 'string') {
                try {
                    URL.revokeObjectURL(activeFloorImageUrl);
                } catch {
                    // Ignore
                }
            }
        };
    }, [activeFloorImageUrl, floor.floorImage]);

    const {
        getRootProps,
        getInputProps,
        isDragActive
    } = useDropzone({
        onDrop: (acceptedFiles) => onDropFloorImgs(index, acceptedFiles),
        accept: {
            "image/jpeg": [".jpeg", ".jpg"],
            "image/png": [".png"],
            "image/webp": [".webp"],
        },
        multiple: false,
    });

    const floorHeading = `${getOrdinal(index)} floor`;

    return (
        <div className="w-full bg-card text-card-foreground rounded-2xl border newBorderColor shadow-card flex flex-col items-start overflow-hidden">
            {/* Floor Card Header */}
            <div className="w-full p-3 sm:p-4 border-b newBorderColor flex items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-center gap-3 sm:gap-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl primaryBgLight12 flex items-center justify-center shrink-0">
                        <HiOutlineMapPin className="w-5 h-5 sm:w-6 sm:h-6 primaryColor" />
                    </div>
                    <div className="flex-1 flex flex-col justify-start items-start gap-0.5">
                        <h3 className="brandColor text-lg sm:text-xl font-bold leading-tight sm:leading-6 capitalize">
                            {floorHeading}
                        </h3>
                        <p className="leadColor text-sm sm:text-base font-medium leading-5 sm:leading-6">
                            {t("titleAndFloorPlanImage")}
                        </p>
                    </div>
                </div>

                {totalFloors > 1 && (
                    <button
                        type="button"
                        onClick={() => handleRemoveFloor(index)}
                        aria-label={t("remove")}
                        className="p-2 rounded-xl hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <HiOutlineTrash className="w-5 h-5" />
                    </button>
                )}
            </div>

            {/* Floor Card Content */}
            <div className="w-full p-3 sm:p-4 md:p-6 flex flex-col gap-4 sm:gap-6 items-start">
                {/* Field 1: Floor title */}
                <div className="flex flex-col gap-2 w-full">
                    <Label htmlFor={`floorTitle_${index}`} className="brandColor text-sm sm:text-base font-medium block">
                        {t("floorTitle")}
                    </Label>
                    <Input
                        id={`floorTitle_${index}`}
                        name="floorTitle"
                        value={floor.floorTitle || ""}
                        onChange={(e) => handleFloorInputChange(index, e)}
                        placeholder={t("floorTitlePlaceholder")}
                        className="w-full h-12 px-4 py-3 primaryBackgroundBg border-[1.5px] newBorderColor rounded-lg text-base md:text-base brandColor placeholder:leadColor placeholder:text-base focus:outline-none focus:primaryBorderColor transition-colors"
                    />
                </div>

                {/* Field 2: Floor Image */}
                <div className="flex flex-col gap-2 w-full">
                    <Label className="brandColor text-sm sm:text-base font-medium block">
                        {t("floorImage")}
                    </Label>

                    {floor.floorImage && activeFloorImageUrl ? (
                        <div className="relative rounded-lg overflow-hidden w-full border newBorderColor">
                            <Image
                                width={600}
                                height={240}
                                src={activeFloorImageUrl}
                                alt={floor.floorTitle || `Floor Plan ${index + 1}`}
                                className="w-full h-[200px] object-cover"
                            />
                            <button
                                type="button"
                                className="absolute top-2 end-2 bg-black/80 hover:bg-black rounded-full p-1.5 text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                onClick={() => removeFloorImgs(index)}
                            >
                                <FaTimes size={12} />
                            </button>
                            <div className="absolute bottom-0 start-0 end-0 bg-black/60 text-white text-xs px-3 py-2 flex justify-between items-center">
                                <span className="truncate max-w-[70%] font-medium">
                                    {typeof floor.floorImage === 'string'
                                        ? floor.floorImage.split('/').pop()
                                        : floor.floorImage.name || t("file")}
                                </span>
                                <span>
                                    {typeof floor.floorImage !== 'string' && floor.floorImage.size
                                        ? `${Math.round(floor.floorImage.size / 1024)} KB`
                                        : ""}
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div
                            {...getRootProps()}
                            className={`w-full primaryBackgroundBg border-[1.5px] border-dashed newBorderColor rounded-lg p-6 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors hover:border-neutral-400 min-h-[140px] ${
                                isDragActive ? "primaryBorderColor primaryBgLight08" : ""
                            }`}
                        >
                            <input {...getInputProps()} />
                            <RiImageAddLine className="w-6 h-6 primaryColor shrink-0" />
                            <p className="text-sm sm:text-base brandColor text-center select-none leading-tight">
                                <span className="opacity-80">{t("dragAndDropOr")} </span>
                                <span className="font-bold underline cursor-pointer">{t("browse")}</span>
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// Floor Details Tab Component for Projects (Matching Figma Node 10100:45685)
const FloorDetails = ({
    floorFormData,
    setFloorFormData,
    handleCheckRequiredFields,
    setRemovedPlans,
    hideFooter = false
}) => {
    const t = useTranslation();

    const getOrdinal = (index) => {
        const j = index + 1;
        if (j === 11 || j === 12 || j === 13) {
            return `${j}th`;
        }
        const suffixes = ["st", "nd", "rd"];
        const remainder = j % 10;
        const suffix = suffixes[remainder - 1] || "th";
        return `${j}${suffix}`;
    };

    const handleAddFloor = () => {
        setFloorFormData((prev) => [...prev, { floorTitle: "", floorImage: null }]);
    };

    const handleRemoveFloor = (index) => {
        const floor = floorFormData[index];
        if (floor?.id && setRemovedPlans) {
            setRemovedPlans((prev) => new Set([...prev, floor.id].filter(Boolean)));
        }

        setFloorFormData((prev) => prev.filter((_, i) => i !== index));
    };

    const handleFloorInputChange = (index, e) => {
        const { name, value } = e.target;
        setFloorFormData((prev) => {
            const updated = [...prev];
            updated[index] = { ...updated[index], [name]: value };
            return updated;
        });
    };

    const onDropFloorImgs = (floorIndex, acceptedFiles) => {
        if (!acceptedFiles || acceptedFiles.length === 0) return;
        setFloorFormData((prev) => {
            const updated = [...prev];
            if (!updated[floorIndex]) {
                updated[floorIndex] = { floorTitle: "", floorImage: null };
            }
            updated[floorIndex] = {
                ...updated[floorIndex],
                floorImage: acceptedFiles[0],
            };
            return updated;
        });
    };

    const removeFloorImgs = (floorIndex) => {
        setFloorFormData((prev) => {
            const updated = [...prev];
            updated[floorIndex] = { ...updated[floorIndex], floorImage: null };
            return updated;
        });
    };

    return (
        <div className="flex flex-col gap-4 sm:gap-6 w-full">
            {/* Top Notice Banner Callout */}
            <div className="w-full bg-[rgba(8,124,124,0.08)] rounded-2xl p-3 sm:p-4 flex items-center gap-3 sm:gap-4">
                <FiTrendingUp className="w-5 h-5 sm:w-6 sm:h-6 primaryColor shrink-0" />
                <p className="leadColor text-sm sm:text-base font-medium leading-5 sm:leading-6">
                    {t("floorDetailsNotice")}
                </p>
            </div>

            {/* Floor Cards List */}
            <div className="flex flex-col gap-4 sm:gap-6 w-full">
                {floorFormData.map((floor, index) => (
                    <FloorCard
                        key={floor.id || index}
                        floor={floor}
                        index={index}
                        getOrdinal={getOrdinal}
                        handleFloorInputChange={handleFloorInputChange}
                        onDropFloorImgs={onDropFloorImgs}
                        removeFloorImgs={removeFloorImgs}
                        handleRemoveFloor={handleRemoveFloor}
                        totalFloors={floorFormData.length}
                        t={t}
                    />
                ))}
            </div>

            {/* Add Floor Button */}
            <div className="flex items-center">
                <button
                    type="button"
                    onClick={handleAddFloor}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl primaryBg text-primary-foreground font-medium text-sm sm:text-base hover:opacity-90 transition-opacity cursor-pointer shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <HiOutlinePlusCircle className="w-5 h-5" />
                    <span>{t("addFloor")}</span>
                </button>
            </div>

            {!hideFooter && (
                <div className="flex justify-end mt-4">
                    <Button
                        onClick={() => {
                            handleCheckRequiredFields("floorDetails", "seoSettings");
                        }}
                        className="px-10 py-5"
                    >
                        {t("next")}
                    </Button>
                </div>
            )}
        </div>
    );
};

export default FloorDetails;
