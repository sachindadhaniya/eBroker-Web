import { useCallback, useEffect, useRef, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { useTranslation } from '@/components/context/TranslationContext'
import { Button } from '@/components/ui/button'
import PropertyPhotosFrame from '@/components/reusable-components/add-property/PropertyPhotosFrame'
import PropertyDocumentsFrame from '@/components/reusable-components/add-property/PropertyDocumentsFrame'
import PropertyVideoFrame from '@/components/reusable-components/add-property/PropertyVideoFrame'

// Images & Video Tab Component for Projects
const ImagesVideoTab = ({
    showLoader,
    handleCheckRequiredFields,
    mediaFormData,
    setMediaFormData,
    isEditing = false,
    isCustomVideoUpload = false,
    handleRemoveGalleryImages,
    handleRemoveDocuments,
    handleRemoveMedia: parentHandleRemoveMedia,
    setShouldRemoveVideo,
    hideFooter = false
}) => {
    const t = useTranslation();

    // Map `titleImage` (single file / URL or empty) to array `titleImages` for PropertyPhotosFrame
    const normalizedMediaFormData = {
        titleImages: mediaFormData.titleImage
            ? [mediaFormData.titleImage]
            : [],
        galleryImages: mediaFormData.galleryImages || [],
        images3D: [],
        documents: mediaFormData.documents || [],
        videoLink: mediaFormData.videoLink || "",
        customVideo: mediaFormData.customVideo || null,
        videoType: mediaFormData.videoType || (mediaFormData.customVideo ? "customVideo" : "videoLink")
    };

    const titleImageUrls = useRef(new Map());
    const galleryImageUrls = useRef(new Map());
    const documentUrls = useRef(new Map());

    useEffect(() => {
        const titleUrls = titleImageUrls.current;
        const galleryUrls = galleryImageUrls.current;
        const docUrls = documentUrls.current;

        return () => {
            [...titleUrls.values(), ...galleryUrls.values(), ...docUrls.values()].forEach(url => {
                try {
                    URL.revokeObjectURL(url);
                } catch {
                    // Ignore revoke errors on cleanup
                }
            });
            titleUrls.clear();
            galleryUrls.clear();
            docUrls.clear();
        };
    }, []);

    const getObjectUrl = useCallback((file, refMap) => {
        if (!file) return '';
        if (typeof file === 'string') return file;
        if (!(file instanceof File || file instanceof Blob)) {
            // Existing image from the API: { id, name: <url>, type, ... } (no `.url` field)
            return file.url || file.name || '';
        }

        const key = file.name || `${file.size}-${file.lastModified}` || JSON.stringify(file);
        if (!refMap.current.has(key)) {
            try {
                const url = URL.createObjectURL(file);
                refMap.current.set(key, url);
            } catch (err) {
                console.error("Error creating object URL:", err);
                return '';
            }
        }
        return refMap.current.get(key);
    }, []);

    // Local removal handler
    const handleLocalRemove = useCallback((mediaType, index) => {
        if (mediaType === 'titleImages' || mediaType === 'titleImage') {
            setMediaFormData(prev => ({
                ...prev,
                titleImage: null
            }));
            return;
        }

        setMediaFormData(prev => {
            const targetKey = mediaType === 'documents' ? 'documents' : 'galleryImages';
            const updatedMedia = [...(prev[targetKey] || [])];
            updatedMedia.splice(index, 1);
            return {
                ...prev,
                [targetKey]: updatedMedia
            };
        });
    }, [setMediaFormData]);

    // Generic media removal handler
    const handleRemoveMedia = useCallback((mediaType, index) => {
        if (isEditing && parentHandleRemoveMedia) {
            try {
                if (mediaType === 'titleImages' || mediaType === 'titleImage') {
                    parentHandleRemoveMedia('titleImage', 0);
                } else {
                    parentHandleRemoveMedia(mediaType, index);
                }
            } catch (error) {
                console.error("Error in parent handler:", error);
                handleLocalRemove(mediaType, index);
            }
            return;
        }

        handleLocalRemove(mediaType, index);
    }, [isEditing, parentHandleRemoveMedia, handleLocalRemove]);

    // Project Title Image Dropzone
    const onDropTitleImage = useCallback((acceptedFiles) => {
        if (acceptedFiles.length > 0) {
            setMediaFormData(prev => ({
                ...prev,
                titleImage: acceptedFiles[0]
            }));
        }
    }, [setMediaFormData]);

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

    // Gallery Images Dropzone
    const onDropGallery = useCallback((acceptedFiles) => {
        setMediaFormData(prev => ({
            ...prev,
            galleryImages: [...(prev.galleryImages || []), ...acceptedFiles]
        }));
    }, [setMediaFormData]);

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

    // Documents Dropzone
    const onDropDocuments = useCallback((acceptedFiles) => {
        setMediaFormData(prev => ({
            ...prev,
            documents: [...(prev.documents || []), ...acceptedFiles]
        }));
    }, [setMediaFormData]);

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
            'application/pdf': ['.pdf'],
            'application/msword': ['.doc', '.docx'],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
            'image/jpeg': ['.jpeg', '.jpg'],
            'image/png': ['.png'],
            'image/webp': ['.webp']
        },
        multiple: true
    });

    // Video Handlers
    const [videoType, setVideoType] = useState(mediaFormData.videoType || (mediaFormData.customVideo ? "customVideo" : "videoLink"));

    const handleVideoInputChange = (e) => {
        const value = e.target.value;
        setMediaFormData(prev => ({ ...prev, videoLink: value }));
        if (isEditing && setShouldRemoveVideo) {
            setShouldRemoveVideo(value === "" && !mediaFormData.customVideo);
        }
    };

    const handleVideoTypeChange = (value) => {
        setVideoType(value);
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
    };

    const onDropCustomVideo = useCallback((acceptedFiles) => {
        if (!acceptedFiles.length) return;
        setMediaFormData(prev => ({ ...prev, customVideo: acceptedFiles[0] }));
        if (isEditing && setShouldRemoveVideo) {
            setShouldRemoveVideo(false);
        }
    }, [setMediaFormData, isEditing, setShouldRemoveVideo]);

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

    return (
        <div className="flex flex-col gap-6 w-full">
            {/* Section 1: Photos Frame (Title Image & Gallery) */}
            <PropertyPhotosFrame
                mediaFormData={normalizedMediaFormData}
                getTitleImageRootProps={getTitleImageRootProps}
                getTitleImageInputProps={getTitleImageInputProps}
                isTitleImageDragActive={isTitleImageDragActive}
                getGalleryRootProps={getGalleryRootProps}
                getGalleryInputProps={getGalleryInputProps}
                isGalleryDragActive={isGalleryDragActive}
                get3DImageRootProps={() => ({})}
                get3DImageInputProps={() => ({})}
                is3DImageDragActive={false}
                handleRemoveMedia={handleRemoveMedia}
                removeGalleryImage={removeGalleryImage}
                getObjectUrl={getObjectUrl}
                titleImageUrls={titleImageUrls}
                galleryImageUrls={galleryImageUrls}
                gallery3DUrls={{ current: new Map() }}
                show3dImage={false}
            />

            {/* Section 2: Documents Frame */}
            <PropertyDocumentsFrame
                mediaFormData={normalizedMediaFormData}
                getDocumentRootProps={getDocumentRootProps}
                getDocumentInputProps={getDocumentInputProps}
                isDocumentDragActive={isDocumentDragActive}
                removeDocument={removeDocument}
                getObjectUrl={getObjectUrl}
                documentUrls={documentUrls}
            />

            {/* Section 3: Video Frame */}
            <PropertyVideoFrame
                mediaFormData={normalizedMediaFormData}
                videoType={videoType}
                handleVideoTypeChange={handleVideoTypeChange}
                handleVideoInputChange={handleVideoInputChange}
                isCustomVideoUpload={isCustomVideoUpload}
                isEditing={isEditing}
                getVideoRootProps={getVideoRootProps}
                getVideoInputProps={getVideoInputProps}
                isVideoDragActive={isVideoDragActive}
                setMediaFormData={setMediaFormData}
                setShouldRemoveVideo={setShouldRemoveVideo}
            />

            {!hideFooter && (
                <div className="flex justify-end mt-4">
                    <Button
                        onClick={() => {
                            handleCheckRequiredFields("imagesVideo", "floorDetails");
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

export default ImagesVideoTab;