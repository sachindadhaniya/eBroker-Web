"use client";
import ProjectDetailsTab from "@/components/reusable-components/add-project/ProjectDetailsTab";
import ImagesVideoTab from "@/components/reusable-components/add-project/ImagesVideoTab";
import FloorDetails from "@/components/reusable-components/add-project/FloorDetails";
import LocationComponent from "@/components/reusable-components/add-property/LocationComponent";
import SEODetailsTab from "@/components/reusable-components/add-property/SEODetailsTab";

// Preview section key -> validator step id and the translation key of its modal title
export const PROJECT_SECTION_VALIDATION = {
    details: "projectDetails",
    media: "imagesVideo",
    floors: "floorDetails",
    location: "location",
    seo: "seoSettings"
};
export const PROJECT_SECTION_TITLES = {
    details: "projectDetails",
    media: "imagesVideo",
    floors: "floorDetails",
    location: "location",
    seo: "seoSettings"
};

const noop = () => {};

// Renders the same tab component the stepper uses, so add/remove behaves identically inside the modal; footers and step guards are off because the modal's Done button validates
const ProjectSectionEditor = ({ section, ...p }) => {
    switch (section) {
        case "details":
            return (
                <ProjectDetailsTab
                    selectedCategory={p.selectedCategory}
                    handleRemoveCategory={p.handleRemoveCategory}
                    projectFormData={p.projectFormData}
                    handleUpdateProjectForm={p.handleUpdateProjectForm}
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
                    handleRemoveGalleryImages={p.handleRemoveGalleryImages}
                    handleRemoveDocuments={p.handleRemoveDocuments}
                    isCustomVideoUpload={p.isCustomVideoUpload}
                    isEditing={p.isEditing}
                    setShouldRemoveVideo={p.setShouldRemoveVideo}
                    hideFooter={true}
                />
            );
        case "floors":
            return (
                <FloorDetails
                    floorFormData={p.floorFormData}
                    setFloorFormData={p.setFloorFormData}
                    handleCheckRequiredFields={noop}
                    setRemovedPlans={p.setRemovedPlans}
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
                    isProperty={false}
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
                    handleSaveAsDraft={noop}
                    handleTabChange={noop}
                    seoFormData={p.seoFormData}
                    selectedLanguage={p.selectedLanguage}
                    setSelectedLanguage={p.setSelectedLanguage}
                    languages={p.languages}
                    translations={p.translations}
                    handleMultiLangChange={p.handleMultiLangChange}
                    handleFillSeoFormData={p.handleFillSeoFormData}
                    isProperty={false}
                    isEditing={Boolean(p.isEditing)}
                    setIsRemoveOgImage={p.setIsRemoveOgImage}
                    handleGenerateAIMetaData={p.handleGenerateAIMetaData}
                    isMetaDataGenerating={p.isMetaDataGenerating}
                    hideFooter={true}
                />
            );
        default:
            return null;
    }
};

export default ProjectSectionEditor;
