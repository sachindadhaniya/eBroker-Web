import { useCallback, useEffect, useRef, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Button } from '@/components/ui/button'
import { useTranslation } from '@/components/context/TranslationContext'
import PropertyPhotosFrame from './PropertyPhotosFrame'
import PropertyDocumentsFrame from './PropertyDocumentsFrame'
import PropertyVideoFrame from './PropertyVideoFrame'

// Images & Video Tab Component
const ImagesVideoTab = ({
    showLoader,
    handleCheckRequiredFields,
    mediaFormData,
    setMediaFormData,
    handleNewFileUpload,
    isEditing = false,
    isProperty = false,
    handleRemoveGalleryImages,
    handleRemoveDocuments,
    handleRemoveMedia: parentHandleRemoveMedia,
    handleTabChange,
    isCustomVideoUpload,
    setShouldRemoveVideo,
    hideFooter = false
}) => {
    const t = useTranslation();

    // Create refs to store object URLs to prevent recreation on every render
    const titleImageUrls = useRef(new Map());
    const gallery3DUrls = useRef(new Map());
    const galleryImageUrls = useRef(new Map());

    // Clean up object URLs when component unmounts
    useEffect(() => {
        const titleImgUrls = titleImageUrls.current;
        const gallery3DImgUrls = gallery3DUrls.current;
        const galleryImgUrls = galleryImageUrls.current;

        return () => {
            [...titleImgUrls.values(),
            ...gallery3DImgUrls.values(),
            ...galleryImgUrls.values()].forEach(url => {
                URL.revokeObjectURL(url);
            });
        };
    }, []);

    // Create or get cached object URL for a file (also handles plain URL strings/objects)
    const getObjectUrl = useCallback((file, urlMap) => {
        if (typeof file === 'string') return file;
        // Existing image from the API: { id, name: <url>, type, ... } (no `.url` field)
        if (!(file instanceof File)) return file?.url || file?.name || '';

        const fileId = file.name || file.id || Date.now().toString();
        if (!urlMap.current.has(fileId)) {
            const url = URL.createObjectURL(file);
            urlMap.current.set(fileId, url);
        }
        return urlMap.current.get(fileId);
    }, []);

    // Generic media removal handler
    const handleRemoveMedia = useCallback((mediaType, index) => {
        if (isEditing && parentHandleRemoveMedia) {
            parentHandleRemoveMedia(mediaType, index);
            return;
        }

        setMediaFormData(prev => {
            const updatedMedia = [...prev[mediaType]];
            updatedMedia.splice(index, 1);
            return {
                ...prev,
                [mediaType]: updatedMedia
            };
        });
    }, [isEditing, parentHandleRemoveMedia, setMediaFormData]);

    // Title Image Handler
    const onDropTitleImage = useCallback((acceptedFiles) => {
        if (isEditing && handleNewFileUpload) {
            handleNewFileUpload('titleImages', acceptedFiles);
        } else {
            setMediaFormData(prev => ({
                ...prev,
                titleImages: acceptedFiles
            }));
        }
    }, [isEditing, handleNewFileUpload, setMediaFormData]);

    const {
        getRootProps: getTitleImageRootProps,
        getInputProps: getTitleImageInputProps,
        isDragActive: isTitleImageDragActive
    } = useDropzone({
        onDrop: onDropTitleImage,
        accept: {
            'image/jpeg': ['.jpeg', '.jpg'],
            'image/png': ['.png'],
            'image/webp': ['.webp']
        },
        multiple: false
    });

    // Document Handler
    const onDropDocuments = useCallback((acceptedFiles) => {
        if (isEditing && handleNewFileUpload) {
            handleNewFileUpload('documents', acceptedFiles);
        } else {
            setMediaFormData(prev => ({
                ...prev,
                documents: [...prev.documents, ...acceptedFiles]
            }));
        }
    }, [isEditing, handleNewFileUpload, setMediaFormData]);

    const removeDocument = useCallback((index, docId) => {
        if (isEditing && handleRemoveDocuments) {
            handleRemoveDocuments(index, docId);
            return;
        }

        handleRemoveMedia('documents', index);
    }, [isEditing, handleRemoveDocuments, handleRemoveMedia]);

    const {
        getRootProps: getDocumentRootProps,
        getInputProps: getDocumentInputProps,
        isDragActive: isDocumentDragActive
    } = useDropzone({
        onDrop: onDropDocuments,
        accept: {
            'image/jpeg': ['.jpeg', '.jpg'],
            'image/png': ['.png'],
            'image/webp': ['.webp'],
            'application/pdf': ['.pdf'],
            'application/msword': ['.doc', '.docx'],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
        },
        multiple: true
    });

    // 3D Image Handler
    const onDrop3DImage = useCallback((acceptedFiles) => {
        if (isEditing && handleNewFileUpload) {
            handleNewFileUpload('images3D', acceptedFiles);
        } else {
            setMediaFormData(prev => ({
                ...prev,
                images3D: acceptedFiles
            }));
        }
    }, [isEditing, handleNewFileUpload, setMediaFormData]);

    const {
        getRootProps: get3DImageRootProps,
        getInputProps: get3DImageInputProps,
        isDragActive: is3DImageDragActive
    } = useDropzone({
        onDrop: onDrop3DImage,
        accept: {
            'image/jpeg': ['.jpeg', '.jpg'],
            'image/png': ['.png'],
            'image/webp': ['.webp']
        },
        multiple: false
    });

    // Gallery Images Handler
    const onDropGallery = useCallback((acceptedFiles) => {
        if (isEditing && handleNewFileUpload) {
            handleNewFileUpload('galleryImages', acceptedFiles);
        } else {
            setMediaFormData(prev => ({
                ...prev,
                galleryImages: [...prev.galleryImages, ...acceptedFiles]
            }));
        }
    }, [isEditing, handleNewFileUpload, setMediaFormData]);

    const removeGalleryImage = useCallback((index, id) => {
        if (isEditing && handleRemoveGalleryImages) {
            handleRemoveGalleryImages(index, id);
            return;
        }

        handleRemoveMedia('galleryImages', index);
    }, [isEditing, handleRemoveGalleryImages, handleRemoveMedia]);

    const {
        getRootProps: getGalleryRootProps,
        getInputProps: getGalleryInputProps,
        isDragActive: isGalleryDragActive
    } = useDropzone({
        onDrop: onDropGallery,
        accept: {
            'image/jpeg': ['.jpeg', '.jpg'],
            'image/png': ['.png'],
            'image/webp': ['.webp']
        },
        multiple: true
    });

    // Video type derived from mediaFormData so it stays in sync when edit/draft data loads after mount
    const videoType = mediaFormData.videoType || "youtubeLink";

    // Video link handler
    const handleVideoInputChange = (e) => {
        const value = e.target.value;
        setMediaFormData(prev => ({
            ...prev,
            videoLink: value,
            videoType: (prev.videoType === 'youtubeLink' || prev.videoType === 'vimeoLink')
                ? prev.videoType
                : 'youtubeLink'
        }));
        if (isEditing && setShouldRemoveVideo) {
            setShouldRemoveVideo(value === "" && !mediaFormData.customVideo);
        }
    };

    // Custom video upload handler
    const onDropCustomVideo = useCallback((acceptedFiles) => {
        if (!acceptedFiles.length) return;
        if (isEditing && handleNewFileUpload) {
            handleNewFileUpload('customVideo', acceptedFiles);
        } else {
            setMediaFormData(prev => ({ ...prev, customVideo: acceptedFiles[0] }));
        }
        setMediaFormData(prev => ({ ...prev, videoType: 'customVideo' }));
        if (isEditing && setShouldRemoveVideo) {
            setShouldRemoveVideo(false);
        }
    }, [isEditing, handleNewFileUpload, setMediaFormData, setShouldRemoveVideo]);

    const {
        getRootProps: getVideoRootProps,
        getInputProps: getVideoInputProps,
        isDragActive: isVideoDragActive
    } = useDropzone({
        onDrop: onDropCustomVideo,
        accept: {
            'video/mp4': ['.mp4'],
            'video/webm': ['.webm'],
            'video/ogg': ['.ogg'],
            'video/quicktime': ['.mov'],
        },
        multiple: false
    });

    const handleVideoTypeChange = (value) => {
        setMediaFormData(prev => ({
            ...prev,
            videoType: value,
            ...(value === 'customVideo'
                ? { videoLink: '' }
                : { customVideo: null }
            )
        }));
        if (isEditing && setShouldRemoveVideo && value === 'customVideo') {
            setShouldRemoveVideo(true);
        }
    }

    return (
        <div className="flex flex-col gap-6 w-full">
            {/* Section 1: Photos Frame */}
            <PropertyPhotosFrame
                mediaFormData={mediaFormData}
                getTitleImageRootProps={getTitleImageRootProps}
                getTitleImageInputProps={getTitleImageInputProps}
                isTitleImageDragActive={isTitleImageDragActive}
                getGalleryRootProps={getGalleryRootProps}
                getGalleryInputProps={getGalleryInputProps}
                isGalleryDragActive={isGalleryDragActive}
                get3DImageRootProps={get3DImageRootProps}
                get3DImageInputProps={get3DImageInputProps}
                is3DImageDragActive={is3DImageDragActive}
                handleRemoveMedia={handleRemoveMedia}
                removeGalleryImage={removeGalleryImage}
                getObjectUrl={getObjectUrl}
                titleImageUrls={titleImageUrls}
                galleryImageUrls={galleryImageUrls}
                gallery3DUrls={gallery3DUrls}
            />

            {/* Section 2: Documents Frame */}
            <PropertyDocumentsFrame
                mediaFormData={mediaFormData}
                getDocumentRootProps={getDocumentRootProps}
                getDocumentInputProps={getDocumentInputProps}
                isDocumentDragActive={isDocumentDragActive}
                removeDocument={removeDocument}
            />

            {/* Section 3: Video Frame */}
            <PropertyVideoFrame
                mediaFormData={mediaFormData}
                setMediaFormData={setMediaFormData}
                videoType={videoType}
                handleVideoTypeChange={handleVideoTypeChange}
                handleVideoInputChange={handleVideoInputChange}
                isCustomVideoUpload={isCustomVideoUpload}
                getVideoRootProps={getVideoRootProps}
                getVideoInputProps={getVideoInputProps}
                isVideoDragActive={isVideoDragActive}
                isEditing={isEditing}
                setShouldRemoveVideo={setShouldRemoveVideo}
            />

            {/* Submit Button (if hideFooter is false) */}
            {!hideFooter && (
                <div className="flex justify-end mt-4">
                    <Button
                        onClick={() => handleTabChange(isProperty ? "facilities" : "floorDetails")}
                        className="px-10 py-5"
                    >
                        {t("next")}
                    </Button>
                </div>
            )}
        </div>
    );
};

export default ImagesVideoTab