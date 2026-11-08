"use client";
import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { getCurrencies } from "@/api/apiRoutes";
import { useTranslation } from "@/components/context/TranslationContext";
import { buildPropertyPreview, getPreviewCurrency } from "@/utils/preview/propertyPreviewAdapter";
import PropertyGallery from "@/components/property-detail/PropertyGallery";
import PropertyInfoBanner from "@/components/property-detail/PropertyInfoBanner";
import AboutProperty from "@/components/property-detail/AboutProperty";
import FeaturesAmenities from "@/components/property-detail/FeatureAmenities";
import PropertyAddress from "@/components/property-detail/PropertyAddress";
import FileAttachments from "@/components/project-details/FileAttachments";
import LightBox from "@/components/property-detail/LightBox";
import PreviewEditable from "./PreviewEditable";
import PreviewSeoSection from "./PreviewSeoSection";
import { buildListingPath } from "@/utils/preview/listingPath";

const PropertyPreview = ({ formState, onEdit }) => {
  const t = useTranslation();
  const webSettings = useSelector((state) => state.WebSetting?.data);
  // Frozen on open so typing elsewhere can't rebuild the preview and its blob URLs
  const [snapshot] = useState(formState);
  const [currencies, setCurrencies] = useState([]);
  const [viewerIsOpen, setViewerIsOpen] = useState(false);
  const [currentImage, setCurrentImage] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getCurrencies()
      .then((response) => {
        if (!cancelled) setCurrencies(response?.data || []);
      })
      .catch((error) => console.error("Failed to fetch currencies:", error));
    return () => {
      cancelled = true;
    };
  }, []);

  // Media is built once; the late currency response is layered on top so blob URLs and players are not recreated
  const [built] = useState(() => buildPropertyPreview(snapshot));
  useEffect(() => () => built.revoke(), [built]);

  const data = useMemo(
    () => ({ ...built.data, property_currency: getPreviewCurrency(currencies, snapshot.propertyFormData?.currency_id) }),
    [built, currencies, snapshot]
  );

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
  const hasMedia = Boolean(data.title_image || data.gallery.length || data.video_link);
  const hasLocation = Boolean(data.latitude && data.longitude);
  const hasFeatures =
    data?.parameters?.length > 0 &&
    data.parameters.some(
      (elem) => elem.value !== null && elem.value !== "" && elem.value !== "0"
    );
  const hasNearbyFacilities =
    data?.assign_facilities?.length > 0 &&
    data.assign_facilities.some(
      (elem) => elem.distance !== null && elem.distance !== "" && elem.distance !== 0
    );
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
        isEmpty={!hasMedia}
        emptyTitle={t("noPhotosFound")}
        actions={[
          { label: t("editPhotos"), target: { step: "imagesVideo", fieldId: "preview-section-photos" } },
          { label: t("editVideo"), target: { step: "imagesVideo", fieldId: "video-url" } },
        ]}
      >
        <PropertyGallery
          galleryPhotos={data.gallery}
          titleImage={data.title_image}
          PlaceholderImage={webSettings?.web_placeholder_logo}
          videoLink={data.video_link}
          videoType={data.video_type}
          onImageClick={handleImageClick}
          carouselContainerClassName="md:py-0"
        />
      </PreviewEditable>

      <PreviewEditable
        onEdit={onEdit}
        actions={[
          { label: t("editTitle"), target: { step: "propertyDetails", fieldId: "property-title" } },
          { label: t("editPrice"), target: { step: "propertyDetails", fieldId: "property-price" } },
        ]}
      >
        {/* The live page puts this card on a tinted background; on the overlay's white it needs its own border */}
        <div className="newBorder rounded-xl">
          <PropertyInfoBanner property={data} />
        </div>
      </PreviewEditable>

      <PreviewEditable
        onEdit={onEdit}
        isEmpty={!data.description}
        emptyTitle={t("noDescriptionFound")}
        actions={[{ label: t("editDescription"), target: { step: "propertyDetails", fieldId: "property-description" } }]}
      >
        <AboutProperty description={data.description} />
      </PreviewEditable>

      {/* Features & Amenities (Parameters from Facilities tab) */}
      <PreviewEditable
        onEdit={onEdit}
        isEmpty={!hasFeatures}
        emptyTitle={t("noFeaturesFound")}
        actions={[{ label: t("editFeatures"), target: { step: "facilities", fieldId: null } }]}
      >
        <FeaturesAmenities
          data={{ ...data, assign_facilities: [] }}
          DistanceSymbol={webSettings?.distance_option}
        />
      </PreviewEditable>

      {/* Nearby / Outdoor Facilities (Outdoor Facilities tab) */}
      <PreviewEditable
        onEdit={onEdit}
        isEmpty={!hasNearbyFacilities}
        emptyTitle={t("noNearbyPlacesFound")}
        actions={[{ label: t("editNearbyPlaces"), target: { step: "outdoorFacilities", fieldId: null } }]}
      >
        <FeaturesAmenities
          data={{ ...data, parameters: [] }}
          DistanceSymbol={webSettings?.distance_option}
        />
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
          showExactLocation={webSettings?.show_exact_location === "1"}
        />
      </PreviewEditable>

      <PreviewEditable
        onEdit={onEdit}
        isEmpty={!data.documents.length}
        emptyTitle={t("noDocumentsFound")}
        actions={[{ label: t("editDocuments"), target: { step: "imagesVideo", fieldId: "preview-section-documents" } }]}
      >
        <FileAttachments files={data.documents} projectCategory={data.category?.category} isProperty={true} />
      </PreviewEditable>

      {/* SEO section — always shown so the user can see what's filled and jump to edit */}
      <PreviewEditable
        onEdit={onEdit}
        isEmpty={!hasSeo}
        emptyTitle={t("noSeoFound")}
        actions={[{ label: t("editSeoSettings"), target: { step: "seoSettings", fieldId: null } }]}
      >
        <PreviewSeoSection seo={data.seo} listing={{ title: data.title, description: data.description, image: data.title_image, path: buildListingPath("property", data.slug_id, data.title) }} />
      </PreviewEditable>

      <LightBox
        photos={data.gallery}
        title_image={data.title_image}
        viewerIsOpen={viewerIsOpen}
        currentImage={currentImage}
        setCurrentImage={setCurrentImage}
        onClose={() => setViewerIsOpen(false)}
      />
    </div>
  );
};

export default PropertyPreview;

