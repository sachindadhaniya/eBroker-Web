"use client";
import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "@/components/context/TranslationContext";
import { buildProjectPreview } from "@/utils/preview/projectPreviewAdapter";
import ProjectInfoBanner from "@/components/project-details/ProjectInfoBanner";
import ProjectGallery from "@/components/project-details/ProjectGallery";
import AboutProperty from "@/components/property-detail/AboutProperty";
import PropertyAddress from "@/components/property-detail/PropertyAddress";
import FloorAccordion from "@/components/reusable-components/FloorAccordion";
import FileAttachments from "@/components/project-details/FileAttachments";
import LightBox from "@/components/property-detail/LightBox";
import PreviewEditable from "./PreviewEditable";
import PreviewSeoSection from "./PreviewSeoSection";
import { buildListingPath } from "@/utils/preview/listingPath";

const ProjectPreview = ({ formState, onEdit }) => {
  const t = useTranslation();
  const webSettings = useSelector((state) => state.WebSetting?.data);
  // Frozen on open so typing elsewhere can't rebuild the preview and its blob URLs
  const [snapshot] = useState(formState);
  const [viewerIsOpen, setViewerIsOpen] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);

  const built = useMemo(() => buildProjectPreview(snapshot), [snapshot]);
  useEffect(() => () => built.revoke(), [built]);

  const { data } = built;

  const handleImageClick = (index) => {
    setCurrentImage(index);
    setViewerIsOpen(true);
  };
  const details = [
    { label: t("societyApartment") && t("societyApartment") !== "societyApartment" ? t("societyApartment") : "Society/Apartment", value: data.society },
    { label: t("areaLocality") && t("areaLocality") !== "areaLocality" ? t("areaLocality") : "Area/Locality", value: data.area },
    { label: t("zipPinCode") && t("zipPinCode") !== "zipPinCode" ? t("zipPinCode") : "Zip/Pin Code", value: data.pincode },
    { label: t("landmark") && t("landmark") !== "landmark" ? t("landmark") : "Landmark", value: data.landmark },
    { label: t("address"), value: data.address },
    { label: t("country"), value: data.country },
    { label: t("cityVillage") && t("cityVillage") !== "cityVillage" ? t("cityVillage") : "City/Village", value: data.city },
    { label: t("state"), value: data.state },
  ];
  const hasMedia = Boolean(data.image || data.gallery.length || data.video_link);
  const hasLocation = Boolean(data.latitude && data.longitude);
  const hasSeo = Boolean(
    data.seo?.metaTitle ||
    data.seo?.metaDescription ||
    data.seo?.metaKeywords ||
    data.seo?.ogImage ||
    (data.seo?.translations &&
      data.seo.translations.some(
        (tr) =>
          tr.metaTitle ||
          tr.meta_title ||
          tr.metaDescription ||
          tr.meta_description ||
          tr.metaKeywords ||
          tr.meta_keywords
      ))
  );

  return (
    <div className="flex flex-col gap-4 lg:gap-6">
      <PreviewEditable
        onEdit={onEdit}
        actions={[
          { label: t("editTitle"), target: { step: "projectDetails", fieldId: "projectTitle" } },
          { label: t("editProjectType"), target: { step: "projectDetails", fieldId: null } },
        ]}
      >
        <ProjectInfoBanner projectDetails={data} />
      </PreviewEditable>

      <PreviewEditable
        onEdit={onEdit}
        isEmpty={!hasMedia}
        emptyTitle={t("noPhotosFound")}
        actions={[
          { label: t("editPhotos"), target: { step: "imagesVideo", fieldId: "preview-section-photos" } },
          { label: t("editVideo"), target: { step: "imagesVideo", fieldId: "video-url" } },
        ]}
      >
        <ProjectGallery
          galleryPhotos={data.gallery}
          titleImage={data.image}
          PlaceholderImage={webSettings?.web_placeholder_logo}
          isProject={true}
          videoLink={data.video_link}
          videoType={data.video_type}
          onImageClick={handleImageClick}
        />
      </PreviewEditable>

      <PreviewEditable
        onEdit={onEdit}
        isEmpty={!data.description}
        emptyTitle={t("noDescriptionFound")}
        actions={[{ label: t("editDescription"), target: { step: "projectDetails", fieldId: "projectDescription" } }]}
      >
        <AboutProperty description={data.description} isProject={true} />
      </PreviewEditable>

      <PreviewEditable
        onEdit={onEdit}
        isEmpty={!hasLocation}
        emptyTitle={t("noAddressFound")}
        actions={[{ label: t("editAddress"), target: { step: "location", fieldId: "address" } }]}
      >
        <PropertyAddress
          latitude={data.latitude}
          longitude={data.longitude}
          details={details}
          showMap={true}
          isProject={true}
          showExactLocation={webSettings?.show_exact_location === "1"}
        />
      </PreviewEditable>

      <PreviewEditable
        onEdit={onEdit}
        isEmpty={!data.plans.length}
        emptyTitle={t("noFloorPlansFound")}
        actions={[{ label: t("editFloorPlans"), target: { step: "floorDetails", fieldId: null } }]}
      >
        <FloorAccordion plans={data.plans} />
      </PreviewEditable>

      <PreviewEditable
        onEdit={onEdit}
        isEmpty={!data.documents.length}
        emptyTitle={t("noDocumentsFound")}
        actions={[{ label: t("editDocuments"), target: { step: "imagesVideo", fieldId: "preview-section-documents" } }]}
      >
        <FileAttachments files={data.documents} projectCategory={data.category?.translated_name || data.category?.category} />
      </PreviewEditable>

      {/* SEO section — always shown so the user can see what's filled and jump to edit */}
      <PreviewEditable
        onEdit={onEdit}
        isEmpty={!hasSeo}
        emptyTitle={t("noSeoFound")}
        actions={[{ label: t("editSeoSettings"), target: { step: "seoSettings", fieldId: null } }]}
      >
        <PreviewSeoSection seo={data.seo} listing={{ title: data.title, description: data.description, image: data.image, path: buildListingPath("project", data.slug_id, data.title) }} />
      </PreviewEditable>

      <LightBox
        photos={data.gallery}
        title_image={data.image}
        viewerIsOpen={viewerIsOpen}
        currentImage={currentImage}
        setCurrentImage={setCurrentImage}
        onClose={() => setViewerIsOpen(false)}
        isProject={true}
      />
    </div>
  );
};

export default ProjectPreview;

