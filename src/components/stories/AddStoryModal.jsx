"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslation } from "../context/TranslationContext";
import { getAddedPropertiesApi, getUserProjectsApi, uploadStoryApi } from "@/api/apiRoutes";
import toast from "react-hot-toast";
import {
  IoClose,
  IoCamera, IoVideocam,
  IoImage, IoCameraReverse, IoSearchOutline
} from "react-icons/io5";
import { BiImageAdd } from "react-icons/bi";
import { premiumIcon } from "@/assets/svg";
import propertiesIcon from "@/assets/dashboard-icons/propertiesIcon.svg";
import projectsIcon from "@/assets/dashboard-icons/projectsIcon.svg";
import { ReactSVG } from "react-svg";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import ButtonLoader from "../ui/loaders/ButtonLoader";
import { useSelector } from "react-redux";

const getSupportedVideoMimeType = () => {
  if (typeof window === "undefined" || !window.MediaRecorder) return null;

  const candidateTypes = [
    "video/mp4;codecs=avc1.424028,mp4a.40.2",
    "video/mp4;codecs=avc1",
    "video/mp4",
    "video/quicktime",
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm"
  ];

  for (const mimeType of candidateTypes) {
    if (MediaRecorder.isTypeSupported(mimeType)) {
      return mimeType;
    }
  }
  return null;
};

const AddStoryModal = ({ isOpen, onClose, onSuccess }) => {
  const t = useTranslation();
  const webSettings = useSelector((state) => state.WebSetting?.data);
  const maxDuration = Number(webSettings?.story_max_duration);
  const MAX_VIDEO_SIZE_MB = Number(webSettings?.story_video_max_size);
  const MAX_VIDEO_SIZE_BYTES = MAX_VIDEO_SIZE_MB * 1024 * 1024;
  const videoUploadLimitsText = t("videoUploadLimitsInfo")
    .replace("{{size}}", MAX_VIDEO_SIZE_MB)
    .replace("{{duration}}", Number.isFinite(maxDuration) && maxDuration > 0 ? maxDuration : "-");
  const [step, setStep] = useState(1); // Steps: 1 (Select Type), 2 (Select Entity), 3 (Upload/Record Options), 4 (Trimmer), 5 (Confirm Preview)
  const [entityType, setEntityType] = useState(null); // 'property' or 'project'

  // Step 2 state
  const LISTINGS_LIMIT = 10;
  const [listings, setListings] = useState([]);
  const [loadingListings, setLoadingListings] = useState(false);
  const [loadingMoreListings, setLoadingMoreListings] = useState(false);
  const [listingsOffset, setListingsOffset] = useState(0);
  const [listingsTotal, setListingsTotal] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEntity, setSelectedEntity] = useState(null);

  // Step 3 state
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState("");
  const [mediaType, setMediaType] = useState(""); // 'video' or 'image'
  const fileInputRef = useRef(null);

  // Webcam recorder state
  const [isWebcamActive, setIsWebcamActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const webcamVideoRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const recordedChunksRef = useRef([]);
  const recordingTimerRef = useRef(null);
  const webcamStreamRef = useRef(null);
  const [facingMode, setFacingMode] = useState("user"); // 'user' (front) or 'environment' (back)
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false);
  // Whether the device exposes any camera — drives the "Record" option; optimistic true by default so the button doesn't flash away on browsers that don't support enumerateDevices
  const [hasCamera, setHasCamera] = useState(true);
  // 'photo' or 'video' — switched from within the live webcam UI via the VIDEO/PHOTO tabs, not chosen upfront; stream always includes audio (see handleStartWebcam) so switching mid-session needs no renegotiation
  const [captureMode, setCaptureMode] = useState("photo");

  // Listing gallery picker state
  const [isGalleryPickerOpen, setIsGalleryPickerOpen] = useState(false);
  const [galleryImages, setGalleryImages] = useState([]);
  const [loadingGalleryImages, setLoadingGalleryImages] = useState(false);
  const [selectingGalleryImage, setSelectingGalleryImage] = useState(false);

  // Webcam photo crop state — shown right after a photo is captured so the user can drag/resize a crop box over it to pick the exact frame, like a native photo-picker crop tool
  const [isCropOpen, setIsCropOpen] = useState(false);
  const [rawCaptureUrl, setRawCaptureUrl] = useState("");
  const [cropBox, setCropBox] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [imgRenderSize, setImgRenderSize] = useState({ width: 0, height: 0 });
  const cropImageRef = useRef(null);
  const cropDragRef = useRef({ mode: null, corner: null, startX: 0, startY: 0, startBox: { x: 0, y: 0, width: 0, height: 0 } });
  const CROP_ASPECT_W = 9;
  const CROP_ASPECT_H = 16;
  const CROP_MIN_WIDTH = 60;

  // Step 4 (Video Trimmer) state
  const trimmerVideoRef = useRef(null);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(maxDuration);
  const [videoDuration, setVideoDuration] = useState(0);
  const [timelineThumbnails, setTimelineThumbnails] = useState([]);
  const [isGeneratingThumbs, setIsGeneratingThumbs] = useState(false);

  // Custom drag handles ref & state
  const trackRef = useRef(null);
  const [isDraggingLeft, setIsDraggingLeft] = useState(false);
  const [isDraggingRight, setIsDraggingRight] = useState(false);

  // Custom Thumbnail Upload state
  const [customThumbnailFile, setCustomThumbnailFile] = useState(null);
  const [customThumbnailPreview, setCustomThumbnailPreview] = useState("");
  const thumbnailInputRef = useRef(null);

  // Step 5 Upload state
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Detect camera presence up front so the "Record" option can be hidden on devices with no camera (device `kind` is reported without needing camera permission, unlike `label`)
  useEffect(() => {
    if (!isOpen || typeof window === "undefined" || !navigator.mediaDevices?.enumerateDevices) return;

    let cancelled = false;
    navigator.mediaDevices
      .enumerateDevices()
      .then((devices) => {
        if (cancelled) return;
        setHasCamera(devices.some((device) => device.kind === "videoinput"));
      })
      .catch((err) => {
        console.warn("Error checking camera availability:", err);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const checkMultipleCameras = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter((device) => device.kind === "videoinput");
        setHasMultipleCameras(videoDevices.length > 1);
      }
    } catch (err) {
      console.warn("Error enumerating devices:", err);
    }
  };

  const toggleCamera = async () => {
    if (isRecording) return;
    const newFacingMode = facingMode === "user" ? "environment" : "user";
    setFacingMode(newFacingMode);

    if (webcamStreamRef.current) {
      webcamStreamRef.current.getTracks().forEach((track) => track.stop());
      webcamStreamRef.current = null;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: newFacingMode, width: 1280, height: 720 },
        audio: true,
      });
      webcamStreamRef.current = stream;
      if (webcamVideoRef.current) {
        webcamVideoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error("Error switching camera:", error);
      toast.error(t("cameraNotSupported"));
    }
  };

  // Fetch listings (Properties or Projects) when entityType is chosen
  useEffect(() => {
    if (!entityType || step !== 2) return;

    const fetchListings = async () => {
      setLoadingListings(true);
      try {
        const fetcher = entityType === "property" ? getAddedPropertiesApi : getUserProjectsApi;
        const res = await fetcher({ limit: LISTINGS_LIMIT.toString(), offset: "0", status: 1 });
        if (res && !res?.error) {
          setListings(res?.data || []);
          setListingsTotal(res?.total || 0);
          setListingsOffset(0);
        } else {
          setListings([]);
          setListingsTotal(0);
        }
      } catch (error) {
        console.error("Error fetching listings:", error);
        toast.error(t("somethingWentWrong"));
      } finally {
        setLoadingListings(false);
      }
    };

    fetchListings();
  }, [entityType, step]);

  const handleLoadMoreListings = async () => {
    const nextOffset = listingsOffset + LISTINGS_LIMIT;
    setLoadingMoreListings(true);
    try {
      const fetcher = entityType === "property" ? getAddedPropertiesApi : getUserProjectsApi;
      const res = await fetcher({ limit: LISTINGS_LIMIT.toString(), offset: nextOffset.toString(), status: 1 });
      if (res && !res?.error) {
        setListings((prev) => [...prev, ...(res?.data || [])]);
        setListingsTotal(res?.total || 0);
        setListingsOffset(nextOffset);
      }
    } catch (error) {
      console.error("Error fetching more listings:", error);
      toast.error(t("somethingWentWrong"));
    } finally {
      setLoadingMoreListings(false);
    }
  };

  // Clean up webcam stream, timers and previews
  useEffect(() => {
    return () => {
      stopWebcamStream();
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      if (mediaPreview) URL.revokeObjectURL(mediaPreview);
    };
  }, [mediaPreview]);

  useEffect(() => {
    return () => {
      if (rawCaptureUrl) URL.revokeObjectURL(rawCaptureUrl);
    };
  }, [rawCaptureUrl]);

  const stopWebcamStream = () => {
    if (webcamStreamRef.current) {
      webcamStreamRef.current.getTracks().forEach((track) => track.stop());
      webcamStreamRef.current = null;
    }
    setIsWebcamActive(false);
    setIsRecording(false);
    setCaptureMode("photo"); // Reset to default tab for the next time the camera opens
    setFacingMode("user"); // Reset facing mode
    if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
  };

  // Switch between photo/video capture from within the live camera UI (VIDEO/PHOTO tabs) — the stream already has an audio track (see handleStartWebcam), so this is just a UI mode flip, no renegotiation; locked while recording
  const handleSwitchCaptureMode = (mode) => {
    if (isRecording || mode === captureMode) return;
    setCaptureMode(mode);
  };

  // Start in-app webcam capture — opens directly into the live camera (defaulting to photo mode); the user picks photo vs video from the tabs inside that view
  const handleStartWebcam = async () => {
    const triggerNativeFallback = () => {
      if (fileInputRef.current) {
        fileInputRef.current.setAttribute("accept", captureMode === "photo" ? "image/*" : "video/*");
        fileInputRef.current.setAttribute("capture", "user");
        fileInputRef.current.dataset.expectedType = captureMode === "photo" ? "image" : "video";
        fileInputRef.current.click();
      }
    };

    if (typeof window === "undefined" || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast.error(t("cameraNotSupported"));
      triggerNativeFallback();
      return;
    }

    try {
      // Always request audio too — captureMode can switch to "video" later without needing a fresh getUserMedia call/permission prompt mid-session
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facingMode, width: 1280, height: 720 },
        audio: true,
      });
      webcamStreamRef.current = stream;
      setIsWebcamActive(true);
      await checkMultipleCameras();
      setTimeout(() => {
        if (webcamVideoRef.current) {
          webcamVideoRef.current.srcObject = stream;
        }
      }, 200);
    } catch (error) {
      console.warn("WebRTC webcam error:", error);
      if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
        toast.error(t("cameraPermissionDenied"));
      } else {
        toast.error(t("cameraNotSupported"));
      }
      triggerNativeFallback();
    }
  };

  // Capture a still frame from the live webcam stream as the story image — downscaled to fit within 1080x720 and WebP-compressed (backing off quality if needed) to stay under the upload limit; falls back to JPEG on browsers (e.g. older Safari) that can't encode WebP
  const CAPTURED_PHOTO_MAX_SIZE_BYTES = 3 * 1024 * 1024;
  const CROPPED_PHOTO_OUTPUT_WIDTH = 1080;
  const CROPPED_PHOTO_OUTPUT_HEIGHT = 1920;

  const canvasSupportsWebp = (canvas) => canvas.toDataURL("image/webp").startsWith("data:image/webp");

  // Grab the full-resolution frame and hand it to the cropper instead of finalizing immediately — the webcam stream stays alive underneath so "Retake" is instant
  const handleCapturePhoto = () => {
    const video = webcamVideoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (!blob) {
        toast.error(t("cameraNotSupported"));
        return;
      }
      setRawCaptureUrl(URL.createObjectURL(blob));
      setIsCropOpen(true);
    }, "image/jpeg", 0.92);
  };

  // Cropper: once the full photo has loaded at its rendered (on-screen) size, seed the crop box as the largest 9:16 rectangle that fits centered inside it
  const handleCropImageLoad = (e) => {
    const img = e.target;
    const renderSize = { width: img.clientWidth, height: img.clientHeight };
    setImgRenderSize(renderSize);

    let boxWidth, boxHeight;
    if (renderSize.width / renderSize.height > CROP_ASPECT_W / CROP_ASPECT_H) {
      boxHeight = renderSize.height;
      boxWidth = boxHeight * (CROP_ASPECT_W / CROP_ASPECT_H);
    } else {
      boxWidth = renderSize.width;
      boxHeight = boxWidth * (CROP_ASPECT_H / CROP_ASPECT_W);
    }

    setCropBox({
      x: (renderSize.width - boxWidth) / 2,
      y: (renderSize.height - boxHeight) / 2,
      width: boxWidth,
      height: boxHeight,
    });
  };

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  // Dragging inside the box moves it; dragging a corner handle resizes it (aspect stays locked to 9:16), both clamped to stay within the photo
  const handleCropBoxPointerDown = (e) => {
    e.stopPropagation();
    cropDragRef.current = { mode: "move", corner: null, startX: e.clientX, startY: e.clientY, startBox: { ...cropBox } };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCropHandlePointerDown = (e, corner) => {
    e.stopPropagation();
    cropDragRef.current = { mode: "resize", corner, startX: e.clientX, startY: e.clientY, startBox: { ...cropBox } };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCropPointerMove = (e) => {
    const drag = cropDragRef.current;
    if (!drag.mode) return;
    const { width: imgW, height: imgH } = imgRenderSize;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;

    if (drag.mode === "move") {
      setCropBox({
        ...drag.startBox,
        x: clamp(drag.startBox.x + dx, 0, imgW - drag.startBox.width),
        y: clamp(drag.startBox.y + dy, 0, imgH - drag.startBox.height),
      });
      return;
    }

    const { corner, startBox } = drag;
    const growRight = corner === "br" || corner === "tr";
    const growDown = corner === "br" || corner === "bl";
    const anchorX = growRight ? startBox.x : startBox.x + startBox.width;
    const anchorY = growDown ? startBox.y : startBox.y + startBox.height;

    let newWidth = Math.max(CROP_MIN_WIDTH, growRight ? startBox.width + dx : startBox.width - dx);
    newWidth = Math.min(newWidth, growRight ? imgW - anchorX : anchorX);

    let newHeight = newWidth * (CROP_ASPECT_H / CROP_ASPECT_W);
    const maxHeight = growDown ? imgH - anchorY : anchorY;
    if (newHeight > maxHeight) {
      newHeight = maxHeight;
      newWidth = newHeight * (CROP_ASPECT_W / CROP_ASPECT_H);
    }

    setCropBox({
      width: newWidth,
      height: newHeight,
      x: growRight ? anchorX : anchorX - newWidth,
      y: growDown ? anchorY : anchorY - newHeight,
    });
  };

  const handleCropPointerUp = () => {
    cropDragRef.current.mode = null;
  };

  // Discard the raw capture and return to the still-running live camera view.
  const handleRetakePhoto = () => {
    if (rawCaptureUrl) URL.revokeObjectURL(rawCaptureUrl);
    setRawCaptureUrl("");
    setIsCropOpen(false);
  };

  // Map the crop box (in on-screen pixels) back to source-image pixel coordinates and render only that region into a fixed 9:16 output canvas
  const handleConfirmCrop = async () => {
    const img = cropImageRef.current;
    if (!img || !imgRenderSize.width) return;

    const scale = img.naturalWidth / imgRenderSize.width;
    const srcX = cropBox.x * scale;
    const srcY = cropBox.y * scale;
    const srcW = cropBox.width * scale;
    const srcH = cropBox.height * scale;

    const canvas = document.createElement("canvas");
    canvas.width = CROPPED_PHOTO_OUTPUT_WIDTH;
    canvas.height = CROPPED_PHOTO_OUTPUT_HEIGHT;
    canvas.getContext("2d").drawImage(img, srcX, srcY, srcW, srcH, 0, 0, canvas.width, canvas.height);

    const mimeType = canvasSupportsWebp(canvas) ? "image/webp" : "image/jpeg";
    const extension = mimeType === "image/webp" ? "webp" : "jpg";

    const captureAtQuality = (quality) =>
      new Promise((resolve) => canvas.toBlob(resolve, mimeType, quality));

    let quality = 0.9;
    let blob = await captureAtQuality(quality);
    while (blob && blob.size > CAPTURED_PHOTO_MAX_SIZE_BYTES && quality > 0.4) {
      quality -= 0.1;
      blob = await captureAtQuality(quality);
    }

    if (!blob) {
      toast.error(t("cameraNotSupported"));
      return;
    }

    const file = new File([blob], `captured-story-${Date.now()}.${extension}`, { type: mimeType });

    URL.revokeObjectURL(rawCaptureUrl);
    setRawCaptureUrl("");
    setIsCropOpen(false);
    stopWebcamStream();
    setupMedia(file, "image");
  };

  // Start Recording
  const handleStartRecording = () => {
    if (!webcamStreamRef.current) return;

    const preferredMime = getSupportedVideoMimeType();
    const isMp4Supported = preferredMime && (
      preferredMime.includes("mp4") || preferredMime.includes("quicktime")
    );
    const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);

    if (!isMp4Supported) {
      if (isMobile) {
        // In-app recording won't produce an MP4 on this browser — fall back to the device's native camera app instead of recording an unsupported format
        toast.error(t("browserNoMp4SwitchCamera"));
        stopWebcamStream();
        if (fileInputRef.current) {
          fileInputRef.current.setAttribute("accept", "video/*");
          fileInputRef.current.setAttribute("capture", "user");
          fileInputRef.current.dataset.expectedType = "video";
          fileInputRef.current.click();
        }
        return;
      } else {
        toast.error(t("browserNoMp4Warning"));
      }
    }

    recordedChunksRef.current = [];
    const mimeType = preferredMime || "video/webm";
    const options = { mimeType };

    try {
      const recorder = new MediaRecorder(webcamStreamRef.current, options);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          recordedChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const actualMime = recorder.mimeType || mimeType;
        const isWebM = actualMime.includes("webm");
        const isQuickTime = actualMime.includes("quicktime");

        let resolvedMime = "video/mp4";
        let extension = "mp4";

        if (isWebM) {
          resolvedMime = "video/webm";
          extension = "webm";
        } else if (isQuickTime) {
          resolvedMime = "video/quicktime";
          extension = "mov";
        }

        const blob = new Blob(recordedChunksRef.current, { type: resolvedMime });
        const file = new File([blob], `recorded-story-${Date.now()}.${extension}`, { type: resolvedMime });

        if (file.size > MAX_VIDEO_SIZE_BYTES) {
          toast.error(t("videoSizeTooLarge").replace("{{size}}", MAX_VIDEO_SIZE_MB));
          return;
        }

        setupMedia(file, "video");
      };

      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => {
          if (prev >= maxDuration - 1) {
            // Stop at the configured max duration
            handleStopRecording();
            return maxDuration;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (e) {
      console.error("MediaRecorder start failed:", e);
      toast.error(t("cameraNotSupported"));
      stopWebcamStream();
    }
  };

  // Stop Recording
  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      clearInterval(recordingTimerRef.current);
      stopWebcamStream();
    }
  };

  // Fetch title image + gallery images of the selected listing
  const handleOpenGalleryPicker = () => {
    if (!selectedEntity) return;
    setIsGalleryPickerOpen(true);
    setLoadingGalleryImages(true);
    setGalleryImages([]);

    const images = [];

    if (entityType === "property") {
      if (selectedEntity?.title_image) {
        images.push({ url: selectedEntity.title_image, label: t("titleImage"), isTitleImage: true });
      }
      (selectedEntity?.gallery || []).forEach((item) => {
        if (item?.image_url) {
          images.push({ url: item.image_url, label: t("galleryImage"), isTitleImage: false });
        }
      });
    } else {
      if (selectedEntity?.image) {
        images.push({ url: selectedEntity.image, label: t("titleImage"), isTitleImage: true });
      }
      (selectedEntity?.gallary_images || []).forEach((item) => {
        const url = typeof item === "string" ? item : item?.name;
        if (url) {
          images.push({ url, label: t("galleryImage"), isTitleImage: false });
        }
      });
    }

    setGalleryImages(images);
    setLoadingGalleryImages(false);
  };

  // Convert a selected listing image URL into a File and use it as the story image
  const handleSelectGalleryImage = async (image) => {
    if (selectingGalleryImage) return;
    setSelectingGalleryImage(true);
    try {
      const response = await fetch(image.url);
      if (!response.ok) throw new Error("Failed to fetch image");
      const blob = await response.blob();
      const extFromUrl = image.url.split("?")[0].split(".").pop();
      const extension = extFromUrl && extFromUrl.length <= 5 ? extFromUrl : "jpg";
      const file = new File([blob], `story-image-${Date.now()}.${extension}`, {
        type: blob.type || "image/jpeg",
      });
      setIsGalleryPickerOpen(false);
      setGalleryImages([]);
      setupMedia(file, "image");
    } catch (error) {
      console.error("Error selecting listing image:", error);
      toast.error(t("failedToLoadImage"));
    } finally {
      setSelectingGalleryImage(false);
    }
  };

  // Handle uploaded/recorded file selection
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const type = file.type.startsWith("video/") ? "video" : "image";
    const expectedType = e.target.dataset.expectedType;

    if (expectedType && type !== expectedType) {
      toast.error(expectedType === "video" ? t("selectVideoFileOnly") : t("selectImageFileOnly"));
      e.target.value = "";
      return;
    }

    if (type === "video" && file.size > MAX_VIDEO_SIZE_BYTES) {
      toast.error(t("videoSizeTooLarge").replace("{{size}}", MAX_VIDEO_SIZE_MB));
      e.target.value = "";
      return;
    }

    setupMedia(file, type);
    e.target.value = ""; // Reset input value so selecting the same file again triggers onChange
  };

  // Handle custom thumbnail selection
  const handleThumbnailChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCustomThumbnailFile(file);
    const objectUrl = URL.createObjectURL(file);
    setCustomThumbnailPreview(objectUrl);
    e.target.value = ""; // Reset value for consecutive uploads
  };

  const setupMedia = (file, type) => {
    setMediaFile(file);
    setMediaType(type);
    const objectUrl = URL.createObjectURL(file);
    setMediaPreview(objectUrl);

    if (type === "video") {
      setStep(4); // Go to Video Trimmer
    } else {
      setStep(5); // Go to Confirm/Preview
    }
  };

  // Video Trimmer: generate timeline thumbnails in browser on offscreen video
  const generateThumbnails = async (videoUrl, duration) => {
    setIsGeneratingThumbs(true);
    const thumbs = [];
    const video = document.createElement("video");
    video.src = videoUrl;
    video.crossOrigin = "anonymous";
    video.muted = true;
    video.playsInline = true;

    await new Promise((resolve) => {
      video.onloadedmetadata = () => {
        resolve();
      };
    });

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = 160;
    canvas.height = 90;

    const count = 5;
    for (let i = 0; i < count; i++) {
      const time = (i / (count - 1)) * duration;
      video.currentTime = time;

      await new Promise((resolve) => {
        video.onseeked = () => {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          thumbs.push(canvas.toDataURL("image/jpeg"));
          resolve();
        };
      });
    }

    setTimelineThumbnails(thumbs);
    setIsGeneratingThumbs(false);
  };

  // Trimmer load metadata
  const handleTrimmerVideoLoad = (e) => {
    const duration = e.target.duration;
    setVideoDuration(duration);
    setTrimStart(0);
    setTrimEnd(Math.min(duration, maxDuration));
    generateThumbnails(mediaPreview, duration);
  };

  // Constrain video playing within loop range [trimStart, trimEnd]
  useEffect(() => {
    if (step !== 4 || !trimmerVideoRef.current) return;
    const video = trimmerVideoRef.current;

    const handleTimeUpdate = () => {
      if (video.currentTime < trimStart || video.currentTime > trimEnd) {
        video.currentTime = trimStart;
      }
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    return () => {
      video.removeEventListener("timeupdate", handleTimeUpdate);
    };
  }, [step, trimStart, trimEnd]);

  // Handle custom range handle dragging
  useEffect(() => {
    if (!isDraggingLeft && !isDraggingRight) return;

    const handleMove = (clientX) => {
      if (!trackRef.current || !videoDuration) return;
      const rect = trackRef.current.getBoundingClientRect();
      const offset = parseFloat(trackRef.current.dataset.dragOffset) || 0;
      const x = clientX - offset - rect.left;
      const pct = Math.max(0, Math.min(100, (x / rect.width) * 100));
      const time = (pct / 100) * videoDuration;

      if (isDraggingLeft) {
        if (time < trimEnd) {
          const newStart = Math.max(0, Math.min(time, trimEnd - 0.5));
          if (trimEnd - newStart > maxDuration) {
            setTrimStart(trimEnd - maxDuration);
          } else {
            setTrimStart(newStart);
          }
          if (trimmerVideoRef.current) trimmerVideoRef.current.currentTime = newStart;
        }
      } else if (isDraggingRight) {
        if (time > trimStart) {
          const newEnd = Math.min(videoDuration, Math.max(time, trimStart + 0.5));
          if (newEnd - trimStart > maxDuration) {
            setTrimEnd(trimStart + maxDuration);
          } else {
            setTrimEnd(newEnd);
          }
        }
      }
    };

    const handleMouseMove = (e) => handleMove(e.clientX);
    const handleTouchMove = (e) => {
      if (e.touches && e.touches[0]) {
        handleMove(e.touches[0].clientX);
      }
    };

    const handleEnd = () => {
      setIsDraggingLeft(false);
      setIsDraggingRight(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleEnd);
    window.addEventListener("touchmove", handleTouchMove);
    window.addEventListener("touchend", handleEnd);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleEnd);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleEnd);
    };
  }, [isDraggingLeft, isDraggingRight, videoDuration, trimStart, trimEnd, maxDuration]);



  // Perform Final Story Upload
  const handleUploadStory = async () => {
    setIsUploading(true);
    try {
      let finalMedia = mediaFile;
      let finalThumbnail = customThumbnailFile; // Use custom uploaded thumbnail if present
      const duration = mediaType === "video" ? Math.floor(trimEnd - trimStart) : 5;

      // Call Upload Story API
      const res = await uploadStoryApi({
        media: finalMedia,
        media_type: mediaType,
        entity_type: entityType,
        entity_id: selectedEntity.id || selectedEntity.property_id || selectedEntity.project_id,
        thumbnail: finalThumbnail,
        duration_seconds: duration,
      });

      if (res && !res.error) {
        toast.success(t("storyUploadedSuccess"));
        onSuccess?.();
        onClose();
      } else {
        toast.error(res?.message || t("storyUploadFailed"));
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error(error?.message);
    } finally {
      setIsUploading(false);
    }
  };

  // Filter listings based on search
  const filteredListings = listings.filter((item) => {
    const title = item.title || item.name || "";
    return title.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const startPercent = videoDuration ? (trimStart / videoDuration) * 100 : 0;
  const endPercent = videoDuration ? (trimEnd / videoDuration) * 100 : 100;

  const renderFooter = () => {
    if (isGalleryPickerOpen) {
      return (
        <div className="flex w-full shrink-0 items-center justify-between border-t px-4 py-4 sm:px-6 border-border bg-card z-30">
          <button
            type="button"
            onClick={() => {
              setIsGalleryPickerOpen(false);
              setGalleryImages([]);
            }}
            className="text-sm font-bold text-muted-foreground hover:text-foreground transition-colors rounded-xl px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t("previous")}
          </button>
        </div>
      );
    }

    let showPrevious = false;
    let onPrevious = () => {};
    let showContinue = true;
    let continueText = t("continue");
    let onContinue = () => {};
    let isContinueDisabled = false;
    const continueClassName = "h-11 sm:h-12 w-auto rounded-xl px-4 sm:px-6 font-manrope text-base font-medium leading-6 text-white shadow-none disabled:cursor-not-allowed disabled:opacity-50 transition-opacity hover:opacity-90 primaryBg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

    if (step === 1) {
      showPrevious = false;
      onContinue = () => setStep(2);
      isContinueDisabled = !entityType;
    } else if (step === 2) {
      showPrevious = true;
      onPrevious = () => setStep(1);
      onContinue = () => {
        setIsGalleryPickerOpen(false);
        setGalleryImages([]);
        setStep(3);
      };
      isContinueDisabled = !selectedEntity;
    } else if (step === 3) {
      showPrevious = true;
      onPrevious = () => setStep(2);
      onContinue = () => {
        if (mediaType === "image") {
          setStep(5);
        } else {
          setStep(4);
        }
      };
      isContinueDisabled = !mediaPreview;
    } else if (step === 4) {
      showPrevious = true;
      onPrevious = () => {
        // Going back to the record/upload screen invalidates the previously selected video — clear it so Continue can't silently reuse a stale selection
        if (mediaPreview) URL.revokeObjectURL(mediaPreview);
        setMediaFile(null);
        setMediaPreview("");
        setMediaType("");
        setStep(3);
      };
      continueText = t("saveAndContinue");
      onContinue = () => setStep(5);
      isContinueDisabled = false;
    } else if (step === 5) {
      showPrevious = true;
      onPrevious = () => {
        if (mediaType === "image") {
          // Going back to the record/upload screen invalidates the previously selected image (gallery, upload, or webcam) — clear it so Continue can't silently reuse a stale selection
          if (mediaPreview) URL.revokeObjectURL(mediaPreview);
          setMediaFile(null);
          setMediaPreview("");
          setMediaType("");
          setStep(3);
        } else {
          setStep(4);
        }
      };
      continueText = isUploading ? (
        <span className="flex items-center gap-2">
          <ButtonLoader />
          <span>{t("uploadingStory")}</span>
        </span>
      ) : (
        t("uploadStory")
      );
      onContinue = handleUploadStory;
      isContinueDisabled = isUploading;
    }

    return (
      <div className="flex w-full shrink-0 items-center justify-end gap-3 sm:gap-4 border-t px-4 py-3 sm:px-6 sm:py-4 border-border bg-card z-30">
        {showPrevious && (
          <button
            type="button"
            onClick={onPrevious}
            className="text-sm font-bold text-muted-foreground hover:text-foreground transition-colors rounded-xl px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t("previous")}
          </button>
        )}
        {showContinue && (
          <Button
            type="button"
            disabled={isContinueDisabled}
            onClick={onContinue}
            className={continueClassName}
          >
            {continueText}
          </Button>
        )}
      </div>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={(val) => !val && onClose()}>
      <DialogContent className="w-[calc(100%-2rem)] rounded-2xl bg-card text-card-foreground border border-border p-0 shadow-card flex max-h-[90vh] flex-col !gap-0 overflow-hidden [&>button]:hidden sm:w-[calc(100%-3rem)] max-w-[600px]">

        {/* Header Block */}
        <DialogHeader className="p-4 sm:p-6 border-b border-border flex flex-row items-center gap-4 bg-card shrink-0">
          <div className="flex flex-1 min-w-0 items-center gap-2">
            <div className="flex min-w-0 flex-1 flex-col items-start justify-center gap-1.5 sm:gap-2">
              <DialogTitle className="text-lg sm:text-xl leading-6 font-bold brandColor font-manrope">
                {step === 1 && t("addStory")}
                {step === 2 && (entityType === "property" ? t("selectProperty") : t("selectProject"))}
                {step === 3 && (isGalleryPickerOpen ? t("pickFromListingImages") : t("recordOrUploadStory"))}
                {step === 4 && t("trimStory")}
                {step === 5 && t("confirmYourUpload")}
              </DialogTitle>
              <span className="rounded-xl px-2 py-0.5 sm:py-1 text-xs sm:text-sm leading-[18px] font-bold font-manrope primaryBgLight12 primaryColor">
                {`Steps: ${Math.min(step, 4)} of 4`}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-muted p-[6px] transition-colors hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Close modal"
            type="button"
          >
            <IoClose className="h-6 sm:h-7 sm:w-7 text-muted-foreground" aria-hidden="true" />
          </button>
        </DialogHeader>

        {/* Step Body */}
        <div className={`flex-1 overflow-y-auto flex min-h-0 flex-col justify-start ${step === 1 ? "bg-card p-4 sm:p-6" : "p-3 md:p-4"}`}>

          {/* Step 1: Select Type */}
          {step === 1 && (
            <div className="flex w-full select-none flex-col gap-4 sm:gap-6">
              <div className="flex flex-col items-center gap-1 sm:gap-2 rounded-xl px-2 py-3 text-center sm:p-6">
                <h3 className="font-manrope text-lg sm:text-xl md:text-2xl font-bold leading-[22px] sm:leading-[29px] tracking-tight brandColor">
                  {t("whatIsStoryAssociatedWith")}
                </h3>
                <p className="w-full font-manrope text-xs sm:text-sm md:text-base font-medium leading-5 sm:leading-6 text-muted-foreground">
                  {t("selectPublishDestination")}
                </p>
              </div>

              <div className="flex w-full flex-col gap-4 sm:gap-6">
                <button
                  onClick={() => {
                    setEntityType("property");
                  }}
                  type="button"
                  aria-pressed={entityType === "property"}
                  className={`group flex w-full items-center gap-3 sm:gap-4 rounded-2xl bg-card p-3 sm:p-4 text-start transition-all border-[1.5px] hover:primaryBorderColor focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${entityType === "property" ? "primaryBorderColor" : "border-border"}`}
                >
                  <div className={`flex h-12 w-12 sm:h-16 sm:w-16 md:h-[72px] md:w-[72px] shrink-0 items-center justify-center rounded-xl sm:rounded-2xl transition-colors ${entityType === "property" ? "primaryBg" : "primaryBgLight08"}`}>
                    <ReactSVG
                      src={propertiesIcon?.src || propertiesIcon}
                      beforeInjection={(svg) => {
                        svg.setAttribute("style", "height: 100%; width: 100%; display: block;");
                      }}
                      className={`h-7 w-7 sm:h-10 sm:w-10 md:h-12 md:w-12 transition-all ${entityType === "property" ? "[&_path]:fill-white" : "primaryColor [&_path]:fill-current"}`}
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1 sm:gap-2">
                    <h4 className="truncate font-manrope text-sm sm:text-base font-bold brandColor">
                      {t("properties")}
                    </h4>
                    <p className="font-manrope text-xs sm:text-sm font-medium leading-normal text-muted-foreground">
                      {t("propertiesDescription")}
                    </p>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setEntityType("project");
                  }}
                  type="button"
                  aria-pressed={entityType === "project"}
                  className={`group flex w-full items-center gap-3 sm:gap-4 rounded-2xl bg-card p-3 sm:p-4 text-start transition-all border-[1.5px] hover:primaryBorderColor focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${entityType === "project" ? "primaryBorderColor" : "border-border"}`}
                >
                  <div className={`flex h-12 w-12 sm:h-16 sm:w-16 md:h-[72px] md:w-[72px] shrink-0 items-center justify-center rounded-xl sm:rounded-2xl transition-colors ${entityType === "project" ? "primaryBg" : "primaryBgLight08"}`}>
                    <ReactSVG
                      src={projectsIcon?.src || projectsIcon}
                      beforeInjection={(svg) => {
                        svg.setAttribute("style", "height: 100%; width: 100%; display: block;");
                      }}
                      className={`h-7 w-7 sm:h-10 sm:w-10 md:h-12 md:w-12 transition-all ${entityType === "project" ? "[&_path]:fill-white" : "primaryColor [&_path]:fill-current"}`}
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1 sm:gap-2">
                    <h4 className="truncate font-manrope text-sm sm:text-base font-bold brandColor">
                      {t("projects")}
                    </h4>
                    <p className="font-manrope text-xs sm:text-sm font-medium leading-normal text-muted-foreground">
                      {t("projectsDescription")}
                    </p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Listing Picker */}
          {step === 2 && (
            <div className="space-y-3 sm:space-y-4 flex flex-col h-full w-full">
              <div className="relative shrink-0">
                <IoSearchOutline className="absolute start-2.5 sm:start-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 text-muted-foreground" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={entityType === "property" ? t("searchProperties") : t("searchProjects")}
                  className="ps-8 sm:ps-9 bg-muted border-input focus-visible:ring-2 focus-visible:ring-ring rounded-xl text-xs sm:text-sm"
                />
              </div>

              <div className="flex-1 overflow-y-auto min-h-56 max-h-[290px] sm:max-h-[330px] space-y-2 pe-1">
                {loadingListings ? (
                  <div className="flex items-center justify-center py-12">
                    <ButtonLoader />
                  </div>
                ) : filteredListings.length === 0 ? (
                  <p className="text-center py-12 text-muted-foreground text-xs sm:text-sm">
                    {t("noListingFound")}
                  </p>
                ) : (
                  <>
                    {filteredListings.map((item) => {
                      // Properties expose `property_type` (sell/rent); projects expose `type` (upcoming/under_construction)
                      const rawItemType = entityType === "property"
                        ? (item?.property_type === 0 || item?.property_type === "0" ? "sell" : item?.property_type === 1 || item?.property_type === "1" ? "rent" : item?.property_type)
                        : item?.type;
                      const listingType = String(rawItemType ?? "").toLowerCase();
                      const listingTypeLabel = entityType === "property"
                        ? t(listingType)
                        : t(listingType === "under_construction" ? "underConstruction" : "upcoming");

                      const isSelected = selectedEntity && (
                        (selectedEntity.id && selectedEntity.id === item.id) ||
                        (selectedEntity.property_id && selectedEntity.property_id === item.property_id) ||
                        (selectedEntity.project_id && selectedEntity.project_id === item.project_id)
                      );

                      // Style badges dynamically
                      let badgeClassName = "shrink-0 rounded-full px-3 py-1 text-[10px] sm:text-xs font-bold whitespace-nowrap ";
                      if (entityType === "property") {
                        if (listingType === "sell") {
                          badgeClassName += "bg-[color-mix(in_srgb,var(--primary-sell)_12%,transparent)] text-[var(--primary-sell)]";
                        } else {
                          badgeClassName += "bg-[color-mix(in_srgb,var(--primary-rent)_12%,transparent)] text-[var(--primary-rent)]";
                        }
                      } else {
                        badgeClassName += "primaryBg text-white";
                      }

                      return (
                        <div
                          key={item?.id || item?.property_id || item?.project_id}
                          onClick={() => {
                            setSelectedEntity(item);
                          }}
                          className={`flex items-center gap-3 p-2 sm:p-2.5 rounded-xl border transition-all cursor-pointer ${
                            isSelected
                              ? "primaryBorderColor primaryBgLight"
                              : "border-border bg-card hover:primaryBorderColor hover:bg-muted/50"
                          }`}
                        >
                          <div className="relative w-16 h-10 sm:w-20 sm:h-12 rounded-xl overflow-hidden shrink-0 bg-muted">
                            <ImageWithPlaceholder
                              src={item?.title_image || item?.image || item?.meta_title_image}
                              alt={item?.title || item?.name}
                              className="w-full h-full object-cover"
                            />
                            {item?.is_premium && (
                              <span className="absolute top-0.5 start-0.5 flex items-center justify-center rounded-full premiumBgColor p-0.5">
                                <span className="w-3 h-3 sm:w-3.5 sm:h-3.5">{premiumIcon()}</span>
                              </span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-foreground text-xs sm:text-sm truncate">
                              {item?.translated_title || item?.title || item?.name}
                            </h4>
                            <p className="text-xs font-semibold primaryColor truncate">
                              {item?.category?.category || item?.address || item?.city || "Listing"}
                            </p>
                          </div>
                          {listingType && (
                            <span className={badgeClassName}>
                              {listingTypeLabel}
                            </span>
                          )}
                        </div>
                      );
                    })}

                    {!searchQuery && listings.length < listingsTotal && (
                      <div className="flex justify-center pt-2">
                        <button
                          type="button"
                          onClick={handleLoadMoreListings}
                          disabled={loadingMoreListings}
                          className="text-sm font-bold primaryColor hover:underline disabled:opacity-60 flex items-center gap-1.5"
                        >
                          {loadingMoreListings ? <ButtonLoader /> : t("loadMore")}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}

          {/* Step 3: Listing Gallery Picker */}
          {step === 3 && isGalleryPickerOpen && (
            <div className="space-y-4 w-full">
              {loadingGalleryImages ? (
                <div className="flex items-center justify-center py-16">
                  <ButtonLoader />
                </div>
              ) : galleryImages.length === 0 ? (
                <p className="text-center py-16 text-muted-foreground text-xs sm:text-sm">
                  {t("noImagesFound")}
                </p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-3 max-h-96 overflow-y-auto pe-1">
                  {galleryImages.map((image, index) => (
                    <button
                      key={`${image.url}-${index}`}
                      type="button"
                      disabled={selectingGalleryImage}
                      onClick={() => handleSelectGalleryImage(image)}
                      className="relative aspect-square rounded-xl overflow-hidden border border-border hover:primaryBorderColor transition-all disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ImageWithPlaceholder
                        src={image.url}
                        alt={image.label}
                        className="w-full h-full"
                      />
                      {image.isTitleImage && (
                        <span className="absolute bottom-1 inset-x-1 bg-black/60 text-white text-[10px] font-semibold rounded-lg px-1.5 py-0.5 truncate text-center">
                          {image.label}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 3: Record / Upload Options */}
          {step === 3 && !isGalleryPickerOpen && (
            <div className="w-full flex flex-col gap-4 sm:gap-6">

              {/* 1. Selected listing card at the top */}
              {selectedEntity && (
                <div className="w-full flex flex-col gap-2 sm:gap-3 shrink-0">
                  <div className="flex items-center gap-2 px-1">
                    <div className="w-1 h-4 primaryBg rounded-full" />
                    <span className="text-xs sm:text-sm font-bold text-foreground font-manrope">
                      {t("selectedFromListing")}
                    </span>
                  </div>

                  <div className="p-3 sm:p-4 bg-card border border-border rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 select-none">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-16 h-10 sm:w-20 sm:h-12 rounded-xl overflow-hidden shrink-0 bg-muted">
                        <ImageWithPlaceholder
                          src={selectedEntity?.title_image || selectedEntity?.image}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                        {selectedEntity?.is_premium && (
                          <span className="absolute top-0.5 start-0.5 flex items-center justify-center rounded-full premiumBgColor p-0.5">
                            <span className="w-3 h-3 sm:w-3.5 sm:h-3.5">{premiumIcon()}</span>
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs text-muted-foreground capitalize block leading-none mb-1 font-semibold">
                          {entityType}
                        </span>
                        <h4 className="font-bold text-foreground text-xs sm:text-sm truncate max-w-40 xs:max-w-48 sm:max-w-64">
                          {selectedEntity?.title || selectedEntity?.name}
                        </h4>
                      </div>
                    </div>
                    <button
                      onClick={handleOpenGalleryPicker}
                      className="w-full sm:w-auto text-xs primaryColor font-bold shrink-0 rounded-xl border border-border py-2.5 sm:py-0 sm:border-0 text-center sm:text-start hover:underline hover:opacity-80 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {t("selectFromListingGallery")}
                    </button>
                  </div>
                </div>
              )}

              {/* 2. Upload / Record Container Box */}
              {!isWebcamActive ? (
                <div className="w-full border border-border rounded-2xl bg-card p-4 sm:p-5 md:p-6 flex flex-col items-center justify-center gap-3 sm:gap-4 text-center">

                  {/* Soft teal video icon wrapper */}
                  <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-2xl primaryBgLight08 flex items-center justify-center primaryColor shrink-0">
                    <IoVideocam className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-base sm:text-lg font-bold text-foreground tracking-tight">
                      {t("recordOrUploadStory")}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground max-w-xs mx-auto">
                      {t("recordOrUploadStoryDescription")}
                    </p>
                  </div>

                  {/* Gray container for options */}
                  <div className="w-full max-w-md bg-muted p-2.5 sm:p-3 rounded-2xl flex flex-col sm:flex-row items-center gap-2 sm:gap-3 justify-center mt-1">
                    {hasCamera && (
                      <button
                        onClick={handleStartWebcam}
                        className="w-full sm:flex-1 flex items-center justify-center gap-2 py-2.5 px-3.5 sm:py-3 sm:px-4 bg-card text-foreground font-bold text-xs sm:text-sm rounded-xl border border-border transition-colors hover:bg-muted/50 shadow-soft-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <IoCamera className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
                        <span>{t("record")}</span>
                      </button>
                    )}
                    <button
                      onClick={() => {
                        if (fileInputRef.current) {
                          fileInputRef.current.removeAttribute("capture");
                          fileInputRef.current.setAttribute("accept", "video/*");
                          fileInputRef.current.dataset.expectedType = "video";
                          fileInputRef.current.click();
                        }
                      }}
                      className="w-full sm:flex-1 flex items-center justify-center gap-2 py-2.5 px-3.5 sm:py-3 sm:px-4 bg-card text-foreground font-bold text-xs sm:text-sm rounded-xl border border-border transition-all hover:primaryBg hover:text-white hover:primaryBorderColor group shadow-soft-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <IoVideocam className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground group-hover:text-white transition-colors" />
                      <span>{t("uploadVideo")}</span>
                    </button>
                    <button
                      onClick={() => {
                        if (fileInputRef.current) {
                          fileInputRef.current.removeAttribute("capture");
                          fileInputRef.current.setAttribute("accept", "image/*");
                          fileInputRef.current.dataset.expectedType = "image";
                          fileInputRef.current.click();
                        }
                      }}
                      className="w-full sm:flex-1 flex items-center justify-center gap-2 py-2.5 px-3.5 sm:py-3 sm:px-4 bg-card text-foreground font-bold text-xs sm:text-sm rounded-xl border border-border transition-all hover:primaryBg hover:text-white hover:primaryBorderColor group shadow-soft-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      type="button"
                    >
                      <IoImage className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground group-hover:text-white transition-colors" />
                      <span>{t("uploadImage")}</span>
                    </button>
                  </div>

                  <p className="text-[10px] sm:text-xs text-muted-foreground pt-1">
                    {videoUploadLimitsText}
                  </p>
                </div>
              ) : (
                /* Webcam overlay stream UI */
                <div className="relative rounded-2xl overflow-hidden bg-black w-full max-w-xs mx-auto shadow-lg aspect-[9/16]">
                  <video
                    ref={webcamVideoRef}
                    autoPlay
                    muted
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover"
                  />

                  {/* Gradient scrims so overlaid controls stay readable over any footage */}
                  <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/50 to-transparent pointer-events-none" />
                  <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/70 to-transparent pointer-events-none" />

                  {/* Top bar: close + recording timer */}
                  <div className="absolute top-3 inset-x-3 flex items-center justify-between z-20">
                    <button
                      onClick={stopWebcamStream}
                      className="w-9 h-9 flex items-center justify-center bg-black/40 text-white rounded-full hover:bg-black/60 transition-colors"
                      type="button"
                      aria-label="Close camera"
                    >
                      <IoClose className="w-5 h-5" />
                    </button>
                    {captureMode === "video" && (
                      <div className={`flex items-center gap-1.5 text-white text-xs px-2.5 py-1 rounded-full font-bold ${isRecording ? "bg-red-600" : "bg-black/40"}`}>
                        {isRecording && <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                        {recordingSeconds}s / {maxDuration}s
                      </div>
                    )}
                  </div>

                  <div className="absolute bottom-5 inset-x-0 flex flex-col items-center gap-4 z-20">
                    <div className="grid grid-cols-3 items-center w-full px-6">
                      <div className="flex justify-start">
                        {hasMultipleCameras && !isRecording && (
                          <button
                            onClick={toggleCamera}
                            className="w-10 h-10 flex items-center justify-center bg-white/15 text-white rounded-full hover:bg-white/30 transition-colors"
                            type="button"
                            aria-label="Switch camera"
                          >
                            <IoCameraReverse className="w-5 h-5" />
                          </button>
                        )}
                      </div>
                      <div className="flex justify-center">
                        {captureMode === "photo" ? (
                          <button
                            onClick={handleCapturePhoto}
                            className="w-16 h-16 rounded-full bg-white border-4 border-white/40 flex items-center justify-center shadow-lg transition-transform active:scale-95"
                            type="button"
                            aria-label="Capture photo"
                          >
                            <IoCamera className="w-6 h-6 text-black" />
                          </button>
                        ) : !isRecording ? (
                          <button
                            onClick={handleStartRecording}
                            className="w-16 h-16 rounded-full bg-white/10 border-4 border-white flex items-center justify-center shadow-lg transition-transform active:scale-95"
                            type="button"
                            aria-label="Start recording"
                          >
                            <span className="w-11 h-11 rounded-full bg-red-600" />
                          </button>
                        ) : (
                          <button
                            onClick={handleStopRecording}
                            className="w-16 h-16 rounded-full bg-white/10 border-4 border-white flex items-center justify-center shadow-lg transition-transform active:scale-95"
                            type="button"
                            aria-label="Stop recording"
                          >
                            <span className="w-6 h-6 bg-red-600 rounded-sm" />
                          </button>
                        )}
                      </div>
                      <div />
                    </div>

                    {/* Video/Photo mode switcher */}
                    <div className="flex items-center gap-1 bg-white/10 backdrop-blur-sm rounded-full p-1 text-xs font-bold uppercase tracking-wide">
                      <button
                        type="button"
                        onClick={() => handleSwitchCaptureMode("video")}
                        disabled={isRecording}
                        className={`px-4 py-1.5 rounded-full transition-colors ${captureMode === "video" ? "bg-white text-black" : "text-white/70 hover:text-white"} disabled:cursor-not-allowed`}
                      >
                        {t("video")}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSwitchCaptureMode("photo")}
                        disabled={isRecording}
                        className={`px-4 py-1.5 rounded-full transition-colors ${captureMode === "photo" ? "bg-white text-black" : "text-white/70 hover:text-white"} disabled:cursor-not-allowed`}
                      >
                        {t("photo")}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 4: Video Trimmer */}
          {step === 4 && (
            <div className="w-full flex flex-col gap-4 sm:gap-6">

              {/* Group Header title */}
              <div className="w-full flex flex-col gap-2 sm:gap-3 shrink-0 mb-1">
                <div className="flex items-center gap-2 px-1">
                  <div className="w-1 h-4 bg-[var(--primary-color)] rounded-full" />
                  <span className="text-xs sm:text-sm font-bold text-foreground font-manrope">
                    {t("trimYourStory")}
                  </span>
                </div>
              </div>

              {/* Video Player Box Container */}
              <div className="w-full border border-border rounded-2xl bg-card p-3 sm:p-4 md:p-5 flex flex-col justify-center items-center gap-4 text-center">
                <div className="relative rounded-2xl overflow-hidden bg-black w-full max-w-[200px] xs:max-w-[220px] sm:max-w-[240px] shadow-card aspect-[9/16]">
                  <video
                    ref={trimmerVideoRef}
                    src={mediaPreview}
                    autoPlay
                    loop
                    playsInline
                    onLoadedMetadata={handleTrimmerVideoLoad}
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>

              {/* Timeline Track Container Box */}
              <div className="w-full border border-border rounded-2xl bg-card p-4 flex flex-col gap-6" data-name="Trim Container">

                {/* Header Row: Badge showing selected clip length on left, text "Slide your track for perfect clip" on right */}
                <div className="flex items-center gap-2" data-name="Text">
                  <div className="rounded-lg px-3 py-1 text-xs sm:text-sm font-bold shrink-0 primaryBgLight12 primaryColor" data-name="Step">
                    {Math.floor(trimEnd - trimStart)} {t("seconds")}
                  </div>
                  <span className="brandColor text-xs sm:text-sm font-bold">
                    {t("slideYourTrack")}
                  </span>
                </div>

                {/* List: padded gray wrapper around the timeline */}
                <div className="w-full primaryBackgroundBg p-2 rounded-2xl" data-name="List">
                  <div
                    ref={trackRef}
                    className="relative h-[57px] select-none w-full"
                  >
                    {/* Background: full thumbnail strip, dimmed outside the selection */}
                    <div className="absolute inset-0 rounded-lg overflow-hidden" data-name="Background">
                      {isGeneratingThumbs ? (
                        <div className="absolute inset-0 flex items-center justify-center bg-white/60">
                          <ButtonLoader />
                        </div>
                      ) : (
                        <div className="flex w-full h-full">
                          {timelineThumbnails.map((url, i) => (
                            <div key={i} className="flex-1 h-full relative">
                              <ImageWithPlaceholder
                                src={url}
                                alt={`thumbnail-${i}`}
                                className="w-full h-full object-cover pointer-events-none"
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Left dimmed area */}
                      <div
                        className="absolute left-0 top-0 bottom-0 bg-[rgba(0,0,0,0.64)] pointer-events-none z-10"
                        style={{ width: `${startPercent}%` }}
                      />

                      {/* Right dimmed area */}
                      <div
                        className="absolute right-0 top-0 bottom-0 bg-[rgba(0,0,0,0.64)] pointer-events-none z-10"
                        style={{ left: `${endPercent}%` }}
                      />
                    </div>

                    {/* Left drag handle */}
                    <div
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        if (trackRef.current) {
                          const rect = trackRef.current.getBoundingClientRect();
                          const edgeX = rect.left + (startPercent / 100) * rect.width;
                          trackRef.current.dataset.dragOffset = e.clientX - edgeX;
                        }
                        setIsDraggingLeft(true);
                      }}
                      onTouchStart={(e) => {
                        e.stopPropagation();
                        if (trackRef.current && e.touches[0]) {
                          const rect = trackRef.current.getBoundingClientRect();
                          const edgeX = rect.left + (startPercent / 100) * rect.width;
                          trackRef.current.dataset.dragOffset = e.touches[0].clientX - edgeX;
                        }
                        setIsDraggingLeft(true);
                      }}
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-[76px] flex items-center justify-center cursor-ew-resize z-20 touch-none"
                      style={{ left: `${startPercent}%` }}
                      data-name="Trim handler"
                    >
                      <div className="w-[6px] h-[66px] rounded-[100px] primaryBg border-2 border-white shadow-[0_0_8px_rgba(0,0,0,0.25)]" />
                    </div>

                    {/* Right drag handle */}
                    <div
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        if (trackRef.current) {
                          const rect = trackRef.current.getBoundingClientRect();
                          const edgeX = rect.left + (endPercent / 100) * rect.width;
                          trackRef.current.dataset.dragOffset = e.clientX - edgeX;
                        }
                        setIsDraggingRight(true);
                      }}
                      onTouchStart={(e) => {
                        e.stopPropagation();
                        if (trackRef.current && e.touches[0]) {
                          const rect = trackRef.current.getBoundingClientRect();
                          const edgeX = rect.left + (endPercent / 100) * rect.width;
                          trackRef.current.dataset.dragOffset = e.touches[0].clientX - edgeX;
                        }
                        setIsDraggingRight(true);
                      }}
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-[76px] flex items-center justify-center cursor-ew-resize z-20 touch-none"
                      style={{ left: `${endPercent}%` }}
                      data-name="Trim handler"
                    >
                      <div className="w-[6px] h-[66px] rounded-[100px] primaryBg border-2 border-white shadow-[0_0_8px_rgba(0,0,0,0.25)]" />
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* Step 5: Confirm Preview */}
          {step === 5 && (
            <div className="w-full flex flex-col gap-4 sm:gap-6">

              {/* 1. Selected listing card at the top */}
              {selectedEntity && (
                <div className="w-full flex flex-col gap-2 sm:gap-3 shrink-0">
                  <div className="p-3 sm:p-4 bg-card border border-border rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 select-none">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-16 h-10 sm:w-20 sm:h-12 rounded-xl overflow-hidden shrink-0 bg-muted">
                        <ImageWithPlaceholder
                          src={selectedEntity?.title_image || selectedEntity?.image}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                        {selectedEntity?.is_premium && (
                          <span className="absolute top-0.5 start-0.5 flex items-center justify-center rounded-full premiumBgColor p-0.5">
                            <span className="w-3 h-3 sm:w-3.5 sm:h-3.5">{premiumIcon()}</span>
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs text-muted-foreground capitalize block leading-none mb-1 font-semibold">
                          {entityType}
                        </span>
                        <h4 className="font-bold text-foreground text-xs sm:text-sm truncate max-w-40 xs:max-w-48 sm:max-w-64">
                          {selectedEntity?.title || selectedEntity?.name}
                        </h4>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 2. Previews Wrapper */}
              <div className="w-full rounded-2xl bg-muted/50 p-3 xs:p-4 sm:p-6 flex flex-col justify-center items-center gap-4 sm:gap-6" data-name="List">
                <div className="flex flex-row items-center justify-center gap-3 xs:gap-4 sm:gap-6 w-full">

                  {/* 2a. Video or Image Main Media Preview */}
                  <div className="relative rounded-2xl overflow-hidden bg-black w-2/5 max-w-40 shadow-card shrink-0 border aspect-[9/16] border-border">
                    {mediaType === "video" ? (
                      <video
                        src={mediaPreview}
                        autoPlay
                        loop
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageWithPlaceholder
                        src={mediaPreview}
                        alt={t("preview")}
                        className="w-full h-full object-contain"
                      />
                    )}


                  </div>

                  {/* 2b. Custom Thumbnail Upload Box (Only shown if media is a video) */}
                  {mediaType === "video" && (
                    <div
                      onClick={() => {
                        if (thumbnailInputRef.current) thumbnailInputRef.current.click();
                      }}
                      className="relative rounded-2xl overflow-hidden bg-card border border-border hover:primaryBorderColor w-2/5 max-w-40 flex flex-col items-center justify-center gap-2 xs:gap-3 sm:gap-4 p-2 xs:p-3 sm:p-4 text-center cursor-pointer transition-all shrink-0 group aspect-[9/16]"
                    >
                      {customThumbnailPreview ? (
                        <>
                          <ImageWithPlaceholder
                            src={customThumbnailPreview}
                            alt={t("uploadThumbnail")}
                            className="absolute inset-0 w-full h-full object-contain"
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-xs font-bold gap-1 z-30">
                            <BiImageAdd className="w-4 h-4" />
                            <span>{t("change")}</span>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="w-10 h-10 xs:w-12 xs:h-12 sm:w-[72px] sm:h-[72px] rounded-full flex items-center justify-center shrink-0 bg-primaryBgLight08">
                            <BiImageAdd className="w-6 h-6 xs:w-7 xs:h-7 sm:w-10 sm:h-10 primaryColor" />
                          </div>
                          <div className="flex flex-col items-center gap-0.5 xs:gap-1 sm:gap-2">
                            <span className="text-xs xs:text-sm sm:text-base font-bold brandColor leading-tight">{t("uploadThumbnail")}</span>
                            <span className="text-[10px] xs:text-xs sm:text-sm font-medium leadColor">{t("optional")}</span>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {isUploading && mediaType === "video" && (
                <p className="text-xs text-gray-400 text-center -mt-2">
                  {videoUploadLimitsText}
                </p>
              )}
            </div>
          )}
        </div>

        {renderFooter()}

        {/* Full-screen crop overlay — shown right after a webcam photo capture (front
            or rear camera). Shows the whole photo with a draggable/resizable 9:16 crop
            box (corner handles) over it, like a native photo-picker crop tool. */}
        {isCropOpen && (
          <div
            className="fixed inset-0 z-[100] bg-black flex flex-col"
            onPointerMove={handleCropPointerMove}
            onPointerUp={handleCropPointerUp}
            onPointerLeave={handleCropPointerUp}
          >
            <div className="flex items-center justify-between p-4 shrink-0">
              <button
                type="button"
                onClick={handleRetakePhoto}
                className="text-sm font-bold text-white/80 hover:text-white transition-colors"
              >
                {t("retake")}
              </button>
              <span className="text-sm font-bold text-white">
                {t("adjustFrame")}
              </span>
              <button
                type="button"
                onClick={handleConfirmCrop}
                className="text-sm font-bold primaryColor hover:opacity-80 transition-opacity"
              >
                {t("usePhoto")}
              </button>
            </div>

            <p className="text-xs text-white/50 text-center px-4 pb-2 shrink-0">
              {t("dragCornersToResize")}
            </p>

            <div className="flex-1 min-h-0 flex items-center justify-center p-4 overflow-hidden">
              <div className="relative inline-block leading-none">
                {rawCaptureUrl && (
                  <Image
                    ref={cropImageRef}
                    src={rawCaptureUrl}
                    alt=""
                    width={800}
                    height={800}
                    unoptimized
                    draggable={false}
                    onLoad={handleCropImageLoad}
                    className="block max-w-full w-auto h-auto select-none"
                    style={{ maxHeight: "70vh" }}
                  />
                )}

                {imgRenderSize.width > 0 && (
                  <div
                    onPointerDown={handleCropBoxPointerDown}
                    className="absolute touch-none cursor-move"
                    style={{
                      left: cropBox.x,
                      top: cropBox.y,
                      width: cropBox.width,
                      height: cropBox.height,
                      boxShadow: "0 0 0 9999px rgba(0,0,0,0.6)",
                      border: "2px solid white",
                    }}
                  >
                    {/* Rule-of-thirds guide inside the crop box */}
                    <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                      {Array.from({ length: 9 }).map((_, i) => (
                        <div key={i} className="border border-white/30" />
                      ))}
                    </div>

                    {/* Corner resize handles */}
                    {["tl", "tr", "bl", "br"].map((corner) => (
                      <div
                        key={corner}
                        onPointerDown={(e) => handleCropHandlePointerDown(e, corner)}
                        className="absolute w-6 h-6 -m-3 flex items-center justify-center touch-none cursor-nwse-resize"
                        style={{
                          left: corner.includes("l") ? 0 : "100%",
                          top: corner.includes("t") ? 0 : "100%",
                        }}
                      >
                        <div className="w-4 h-4 rounded-full bg-white border-2 primaryBorderColor" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Hidden File Input element */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="video/*,image/*"
          className="hidden"
        />
        <input
          type="file"
          ref={thumbnailInputRef}
          onChange={handleThumbnailChange}
          accept="image/*"
          className="hidden"
        />
      </DialogContent>
    </Dialog>
  );
};

export default AddStoryModal;
