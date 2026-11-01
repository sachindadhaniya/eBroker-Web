"use client";
import PropertyDetailsTab from "@/components/reusable-components/add-property/PropertyDetailsTab";
import ImagesVideoTab from "@/components/reusable-components/add-property/ImagesVideoTab";
import FacilitiesComponent from "@/components/reusable-components/add-property/FacilitiesComponent";
import OutdoorFacilitiesComponent from "@/components/reusable-components/add-property/OutdoorFacilitiesComponent";
import LocationComponent from "@/components/reusable-components/add-property/LocationComponent";
import SEODetailsTab from "@/components/reusable-components/add-property/SEODetailsTab";

// Preview section key -> validator step id and the translation key of its modal title
export const PROPERTY_SECTION_VALIDATION = {
    details: "propertyDetails",
    media: "imagesVideo",
    facilities: "facilities",
    outdoor: "outdoorFacilities",
    location: "location",
    seo: "seoSettings"
};
export const PROPERTY_SECTION_TITLES = {
    details: "propertyDetails",
    media: "imagesVideo",
    facilities: "facilities",
    outdoor: "outdoorFacilities",
    location: "location",
    seo: "seoSettings"
};

const noop = () => {};

// Renders the same tab component the stepper uses, so add/remove behaves identically inside the modal; footers and step guards are off because the modal's Done button validates
const PropertySectionEditor = ({ section, ...p }) => {
    switch (section) {
        case "details":
            return (
                <PropertyDetailsTab
                    selectedCategory={p.selectedCategory}
                    handleRemoveCategory={p.handleRemoveCategory}
                    handleUpdatePropertyForm={p.handleUpdatePropertyForm}
                    propertyFormData={p.propertyFormData}
                    selectedLocationAddress={p.selectedLocationAddress}
                    handleCheckRequiredFields={noop}
                    selectedLanguage={p.selectedLanguage}
                    setSelectedLanguage={p.setSelectedLanguage}
                    languages={p.languages}
                    translations={p.translations}
                    handleMultiLangChange={p.handleMultiLangChange}
                    handleGenerateAIDescription={p.handleGenerateAIDescription}
                    isDescriptionGenerating={p.isDescriptionGenerating}
                    listingCountry={p.listingCountry}
                    setListingCountry={p.setListingCountry}
                    hideCategory={p.hideCategory}
                    hideListingCountry={p.hideListingCountry}
                    isEditing={p.isEditing}
                    hideFooter={true}
                />
            );
        case "media":
            return (
                <ImagesVideoTab
                    showLoader={p.showLoader}
                    handleCheckRequiredFields={noop}
                    mediaFormData={p.mediaFormData}
                    setMediaFormData={p.setMediaFormData}
                    isProperty={true}
                    handleRemoveGalleryImages={p.handleRemoveGalleryImages}
                    handleRemoveDocuments={p.handleRemoveDocuments}
                    handleTabChange={noop}
                    isCustomVideoUpload={p.isCustomVideoUpload}
                    isEditing={p.isEditing}
                    handleNewFileUpload={p.handleNewFileUpload}
                    handleRemoveMedia={p.handleRemoveMedia}
                    setShouldRemoveVideo={p.setShouldRemoveVideo}
                    hideFooter={true}
                />
            );
        case "facilities":
            return (
                <FacilitiesComponent
                    formData={p.parameterFormData}
                    setFormData={p.setParameterFormData}
                    selectedCategory={p.selectedCategory}
                    categories={p.categories}
                    handleCheckRequiredFields={noop}
                    handleTabChange={noop}
                    isEditing={p.isEditing}
                    hideFooter={true}
                />
            );
        case "outdoor":
            return (
                <OutdoorFacilitiesComponent
                    facilities={p.facilities}
                    facilityDistances={p.facilityDistances}
                    handleDistanceChange={p.handleDistanceChange}
                    handleCheckRequiredFields={noop}
                    handleTabChange={noop}
                    isEditing={p.isEditing}
                    hideFooter={true}
                />
            );
        case "location":
            return (
                <LocationComponent
                    selectedLocationAddress={p.selectedLocationAddress}
                    setSelectedLocationAddress={p.setSelectedLocationAddress}
                    handleLocationSelect={p.handleLocationSelect}
                    handleCheckRequiredFields={noop}
                    listingCountry={p.listingCountry}
                    countries={p.countries}
                    onListingCountryChange={p.onListingCountryChange}
                    isEditing={p.isEditing}
                    hideFooter={true}
                />
            );
        case "seo":
            return (
                <SEODetailsTab
                    showLoader={p.showLoader}
                    handleSubmit={noop}
                    handleTabChange={noop}
                    seoFormData={p.seoFormData}
                    selectedLanguage={p.selectedLanguage}
                    setSelectedLanguage={p.setSelectedLanguage}
                    languages={p.languages}
                    translations={p.translations}
                    handleMultiLangChange={p.handleMultiLangChange}
                    handleFillSeoFormData={p.handleFillSeoFormData}
                    handleGenerateAIMetaData={p.handleGenerateAIMetaData}
                    isMetaDataGenerating={p.isMetaDataGenerating}
                    isEditing={p.isEditing}
                    handleSeoImageUpload={p.handleSeoImageUpload}
                    setIsRemoveOgImage={p.setIsRemoveOgImage}
                    hideFooter={true}
                />
            );
        default:
            return null;
    }
};

export default PropertySectionEditor;
