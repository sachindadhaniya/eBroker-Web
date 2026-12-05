import { FaTimes } from 'react-icons/fa'
import { RiVideoUploadLine } from 'react-icons/ri'
import { HiOutlineVideoCamera } from 'react-icons/hi2'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { useTranslation } from '@/components/context/TranslationContext'

const PropertyVideoFrame = ({
    mediaFormData,
    setMediaFormData,
    videoType,
    handleVideoTypeChange,
    handleVideoInputChange,
    isCustomVideoUpload,
    getVideoRootProps,
    getVideoInputProps,
    isVideoDragActive,
    isEditing,
    setShouldRemoveVideo,
}) => {
    const t = useTranslation();

    return (
        <div className="w-full bg-card text-card-foreground shadow-card rounded-2xl border newBorderColor flex flex-col justify-start items-start overflow-hidden">
            {/* Header */}
            <div className="w-full p-3 sm:p-4 border-b newBorderColor flex items-center gap-3 sm:gap-4">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl primaryBgLight12 flex items-center justify-center shrink-0">
                    <HiOutlineVideoCamera className="w-5 h-5 sm:w-6 sm:h-6 primaryColor" />
                </div>
                <div className="flex-1 flex flex-col justify-start items-start gap-0.5">
                    <h3 className="brandColor text-lg sm:text-xl font-bold leading-tight sm:leading-6">
                        {t("video")}
                    </h3>
                    <p className="leadColor text-sm sm:text-base font-medium leading-5 sm:leading-6">
                        {t("videoDesc")}
                    </p>
                </div>
            </div>

            {/* Content: Form Fields */}
            <div className="w-full p-3 sm:p-4 md:p-6 flex flex-col gap-4 sm:gap-6">
                {/* Field 1: Video Link Type */}
                <div className="w-full flex flex-col">
                    <div className="flex items-center gap-1 mb-2">
                        <Label htmlFor="video-type" className="brandColor text-sm sm:text-base font-medium block">
                            {t("videoLink")}
                        </Label>
                    </div>
                    <Select
                        value={videoType || "youtubeLink"}
                        onValueChange={(value) => handleVideoTypeChange(value)}
                    >
                        <SelectTrigger id="video-type" className="w-full h-12 px-4 primaryBackgroundBg border newBorderColor rounded-xl text-sm sm:text-base brandColor focus:ring-0 focus:primaryBorderColor focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                            <SelectValue placeholder={t("selectVideoType")} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="youtubeLink">
                                {t("youtube")}
                            </SelectItem>
                            <SelectItem value="vimeoLink">
                                {t("vimeo")}
                            </SelectItem>
                            {isCustomVideoUpload && (
                                <SelectItem value="customVideo">
                                    {t("customVideo")}
                                </SelectItem>
                            )}
                        </SelectContent>
                    </Select>
                </div>

                {/* Field 2: URL Input or Custom Video Upload */}
                {(videoType === 'youtubeLink' || videoType === 'vimeoLink' || !videoType) && (
                    <div className="w-full flex flex-col">
                        <div className="flex items-center gap-1 mb-2">
                            <Label htmlFor="video-url" className="brandColor text-sm sm:text-base font-medium block">
                                {t("url")}
                            </Label>
                        </div>
                        <Input
                            id="video-url"
                            type="text"
                            value={mediaFormData.videoLink || ""}
                            onChange={handleVideoInputChange}
                            placeholder={t("pasteVideoUrl")}
                            className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-xl text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor focus-visible:ring-2 focus-visible:ring-ring transition-colors"
                        />
                    </div>
                )}

                {/* Drag-and-drop zone for custom video */}
                {videoType === 'customVideo' && isCustomVideoUpload && (
                    <div className="w-full flex flex-col gap-2">
                        <div className="flex items-center gap-1 mb-1">
                            <Label className="brandColor text-sm sm:text-base font-medium block">
                                {t("customVideo")}
                            </Label>
                        </div>

                        {/* Existing server-side video (edit mode) */}
                        {isEditing && mediaFormData.videoLink && !mediaFormData.customVideo && (
                            <div className="relative rounded-xl overflow-hidden border newBorderColor bg-black max-w-md">
                                <video
                                    src={mediaFormData.videoLink}
                                    controls
                                    className="w-full max-h-[200px] object-contain"
                                />
                                <button
                                    type="button"
                                    className="absolute top-2 end-2 bg-black/70 hover:bg-black rounded-full p-1.5 text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    onClick={() => {
                                        setMediaFormData(prev => ({ ...prev, videoLink: '' }))
                                        if (isEditing && setShouldRemoveVideo) {
                                            setShouldRemoveVideo(true);
                                        }
                                    }}
                                >
                                    <FaTimes size={12} />
                                </button>
                            </div>
                        )}

                        {/* Drop zone for new upload */}
                        <div
                            {...getVideoRootProps()}
                            className={`w-full primaryBackgroundBg border-[1.5px] border-dashed newBorderColor rounded-xl p-5 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors hover:border-primary/60 min-h-[135px] ${
                                isVideoDragActive ? 'primaryBorderColor primaryBgLight08' : ''
                            }`}
                        >
                            <input {...getVideoInputProps()} />
                            {mediaFormData.customVideo ? (
                                <div className="flex items-center justify-between w-full px-3 py-2 bg-background text-foreground rounded-xl border newBorderColor">
                                    <span className="text-sm font-medium brandColor truncate">
                                        {mediaFormData.customVideo.name}
                                    </span>
                                    <button
                                        type="button"
                                        className="ms-2 bg-black/80 hover:bg-black rounded-full p-1 text-white transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setMediaFormData(prev => ({ ...prev, customVideo: null }));
                                            if (isEditing && setShouldRemoveVideo && !mediaFormData.videoLink) {
                                                setShouldRemoveVideo(true);
                                            }
                                        }}
                                    >
                                        <FaTimes size={10} />
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <RiVideoUploadLine className="w-6 h-6 primaryColor shrink-0" />
                                    <p className="text-sm sm:text-base brandColor text-center select-none leading-tight">
                                        <span className="opacity-80">{t("dragAndDropOr")} </span>
                                        <span className="font-bold underline cursor-pointer">{t("browse")}</span>
                                    </p>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default PropertyVideoFrame
