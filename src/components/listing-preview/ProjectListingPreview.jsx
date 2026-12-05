"use client";
import { useEffect, useMemo } from "react";
import { useTranslation } from "@/components/context/TranslationContext";
import ImageWithPlaceholder from "@/components/image-with-placeholder/ImageWithPlaceholder";
import { buildProjectPreview } from "@/utils/preview/projectPreviewAdapter";
import PreviewCard from "./PreviewCard";
import PreviewHero from "./PreviewHero";
import PreviewLanguageTabs from "./PreviewLanguageTabs";
import PreviewAiBanner from "./PreviewAiBanner";
import { usePreviewLanguageText } from "./usePreviewLanguageText";
import { countFilledFields } from "./countFilledFields";
import { CategoryChip, DetailsSummary, MediaSummary, TextBlock, TypeBadge, toFileName } from "./PreviewSections";
import { LocationSummary } from "./PreviewSeoLocation";
import SeoLanguagePreview from "./SeoLanguagePreview";

const PROJECT_TYPE_LABELS = { upcoming: "upcoming", under_construction: "underConstruction" };

const FloorPlanList = ({ plans }) => {
    const t = useTranslation();
    return (
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {plans.map((plan) => (
                <li key={plan.id} className="flex items-center gap-3 primaryBackgroundBg rounded-xl p-2.5 min-w-0">
                    {plan.document ? (
                        <div className="relative w-16 h-16 shrink-0 rounded-xl overflow-hidden bg-card border border-border">
                            <ImageWithPlaceholder src={plan.document} alt={plan.title || t("floorImage")} fill className="object-cover" />
                        </div>
                    ) : (
                        <div className="w-16 h-16 shrink-0 rounded-xl border-2 border-dashed border-border bg-card" aria-hidden="true" />
                    )}
                    <div className="flex flex-col gap-0.5 min-w-0">
                        <span className="brandColor text-sm font-semibold truncate">{plan.title || t("notAdded")}</span>
                        {!plan.document && <span className="redColor text-xs font-medium">{t("floorImageIsRequired")}</span>}
                    </div>
                </li>
            ))}
        </ul>
    );
};

const ProjectListingPreview = ({ formState, isAi, languages, translations, selectedLanguage, onSelectLanguage, onEdit, onRemoveGallery, onAddGalleryFiles, onAddTitleFile, onAddOgFile }) => {
    const t = useTranslation();
    const built = useMemo(() => buildProjectPreview(formState), [formState]);
    // Object URLs are created inside buildProjectPreview, so the previous set is revoked whenever it is rebuilt
    useEffect(() => () => built.revoke(), [built]);
    const data = built.data;
    const text = usePreviewLanguageText({ data, languages, translations, selectedLanguage });

    const typeKey = PROJECT_TYPE_LABELS[data.type];
    const videoValue = data.video_type === "customVideo" && data.video_link ? t("customVideo") : data.video_link;
    const editLabel = (title) => `${t("edit")} ${title}`;

    return (
        <div className="w-full flex flex-col gap-3 sm:gap-4">
            {isAi && <PreviewAiBanner filledCount={countFilledFields(formState)} hasTitleImage={Boolean(data.image)} />}
            <PreviewHero
                titleImageUrl={data.image}
                galleryUrls={data.gallery.map((image) => image.name)}
                onEditTitle={() => onEdit("media")}
                onEditGallery={() => onEdit("media")}
                onAddGalleryFiles={onAddGalleryFiles}
                onAddTitleFile={onAddTitleFile}
                onRemoveGallery={onRemoveGallery}
            />
            <PreviewLanguageTabs languages={languages} translations={translations} selectedLanguage={selectedLanguage} onSelect={onSelectLanguage} />

            <PreviewCard
                onEdit={() => onEdit("details")}
                editLabel={editLabel(t("projectDetails"))}
                headerExtra={
                    <>
                        <CategoryChip category={data.category} />
                        <TypeBadge label={typeKey ? t(typeKey) : ""} className="primarySellBg primarySellText" />
                    </>
                }
            >
                <DetailsSummary title={text.title} address={data.address} />
            </PreviewCard>

            <PreviewCard title={t("aboutThisProject")} isEmpty={!text.description} onEdit={() => onEdit("details")} editLabel={editLabel(t("aboutThisProject"))}>
                <TextBlock text={text.description} />
            </PreviewCard>

            <PreviewCard title={t("floorPlans")} isEmpty={data.plans.length === 0} onEdit={() => onEdit("floors")} editLabel={editLabel(t("floorPlans"))}>
                <FloorPlanList plans={data.plans} />
            </PreviewCard>

            <PreviewCard title={t("location")} isEmpty={!data.address} onEdit={() => onEdit("location")} editLabel={editLabel(t("location"))}>
                <LocationSummary address={data.address} city={data.city} state={data.state} country={data.country} latitude={data.latitude} longitude={data.longitude} />
            </PreviewCard>

            <PreviewCard title={t("videoAndDocuments")} onEdit={() => onEdit("media")} editLabel={editLabel(t("videoAndDocuments"))}>
                <MediaSummary videoValue={videoValue} documentNames={data.documents.map((doc) => toFileName(doc.name))} />
            </PreviewCard>

            <PreviewCard title={t("seoSettings")} isEmpty={false} onEdit={() => onEdit("seo")} editLabel={editLabel(t("seoSettings"))}>
                <SeoLanguagePreview data={data} kind="project" languages={languages} translations={translations} selectedLanguage={selectedLanguage} onEditSeo={() => onEdit("seo")} onAddOgFile={onAddOgFile} />
            </PreviewCard>
        </div>
    );
};

export default ProjectListingPreview;
