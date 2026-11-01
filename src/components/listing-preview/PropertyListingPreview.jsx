"use client";
import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { getCurrencies } from "@/api/apiRoutes";
import { useTranslation } from "@/components/context/TranslationContext";
import { useFormatPrice } from "@/hooks/useFormatPrice";
import { buildPropertyPreview } from "@/utils/preview/propertyPreviewAdapter";
import PreviewCard from "./PreviewCard";
import PreviewHero from "./PreviewHero";
import PreviewLanguageTabs from "./PreviewLanguageTabs";
import PreviewAiBanner from "./PreviewAiBanner";
import { usePreviewLanguageText } from "./usePreviewLanguageText";
import { countFilledFields } from "./countFilledFields";
import { CategoryChip, DetailsSummary, DistanceList, InfoGrid, MediaSummary, TextBlock, TypeBadge } from "./PreviewSections";
import { LocationSummary } from "./PreviewSeoLocation";
import SeoLanguagePreview from "./SeoLanguagePreview";

const hasParamValue = (param) => param.value !== null && param.value !== "" && param.value !== "0";
const hasDistance = (facility) => facility.distance !== null && facility.distance !== "" && facility.distance !== 0;

const usePropertyPreviewData = (formState) => {
    const [currencies, setCurrencies] = useState([]);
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

    const built = useMemo(() => buildPropertyPreview({ ...formState, currencies }), [formState, currencies]);
    // Object URLs are created inside buildPropertyPreview, so the previous set is revoked whenever it is rebuilt
    useEffect(() => () => built.revoke(), [built]);
    return built.data;
};

const usePriceLabel = (data) => {
    const t = useTranslation();
    const { formatPrice } = useFormatPrice();
    if (data.price === "") return "";
    const price = formatPrice(data.price, data.property_currency?.code, data.property_currency?.symbol);
    const isRent = data.property_type === "rent" && data.rent_duration;
    return isRent ? `${price} / ${t(String(data.rent_duration).toLowerCase())}` : price;
};

const PropertyListingPreview = ({ formState, isAi, languages, translations, selectedLanguage, onSelectLanguage, onEdit, onRemoveGallery, onAddGalleryFiles, onAddTitleFile, onAddOgFile }) => {
    const t = useTranslation();
    const distanceUnit = useSelector((state) => state.WebSetting?.data)?.distance_option;
    const data = usePropertyPreviewData(formState);
    const text = usePreviewLanguageText({ data, languages, translations, selectedLanguage });
    const priceLabel = usePriceLabel(data);

    const filledParams = data.parameters.filter(hasParamValue);
    const parameters = filledParams.map((param) => ({ key: param.id, label: param.translated_name || param.name, value: param.value }));
    const outdoor = data.assign_facilities.filter(hasDistance);
    const isSell = data.property_type === "sell";
    const videoValue = data.video_type === "customVideo" && data.video_link ? t("customVideo") : data.video_link;
    const editLabel = (title) => `${t("edit")} ${title}`;

    return (
        <div className="w-full flex flex-col gap-3 sm:gap-4">
            {isAi && <PreviewAiBanner filledCount={countFilledFields(formState)} hasTitleImage={Boolean(data.title_image)} />}
            <PreviewHero
                titleImageUrl={data.title_image}
                galleryUrls={data.gallery.map((image) => image.image_url)}
                onEditTitle={() => onEdit("media")}
                onEditGallery={() => onEdit("media")}
                onAddGalleryFiles={onAddGalleryFiles}
                onAddTitleFile={onAddTitleFile}
                onRemoveGallery={onRemoveGallery}
            />
            <PreviewLanguageTabs languages={languages} translations={translations} selectedLanguage={selectedLanguage} onSelect={onSelectLanguage} />

            <PreviewCard
                onEdit={() => onEdit("details")}
                editLabel={editLabel(t("propertyDetails"))}
                headerExtra={
                    <>
                        <CategoryChip category={data.category} />
                        <TypeBadge label={t(data.property_type)} className={isSell ? "primarySellBg primarySellText" : "primaryRentBg primaryRentText"} />
                    </>
                }
            >
                <DetailsSummary title={text.title} price={priceLabel} address={data.address} parameters={filledParams} />
            </PreviewCard>

            <PreviewCard title={t("aboutThisProperty")} isEmpty={!text.description} onEdit={() => onEdit("details")} editLabel={editLabel(t("aboutThisProperty"))}>
                <TextBlock text={text.description} />
            </PreviewCard>

            <PreviewCard title={t("facilities")} isEmpty={parameters.length === 0} onEdit={() => onEdit("facilities")} editLabel={editLabel(t("facilities"))}>
                <InfoGrid items={parameters} />
            </PreviewCard>

            <PreviewCard title={t("outdoorFacilities")} isEmpty={outdoor.length === 0} onEdit={() => onEdit("outdoor")} editLabel={editLabel(t("outdoorFacilities"))}>
                <DistanceList items={outdoor} unit={distanceUnit} />
            </PreviewCard>

            <PreviewCard title={t("location")} isEmpty={!data.address} onEdit={() => onEdit("location")} editLabel={editLabel(t("location"))}>
                <LocationSummary address={data.address} city={data.city} state={data.state} country={data.country} latitude={data.latitude} longitude={data.longitude} />
            </PreviewCard>

            <PreviewCard title={t("videoAndDocuments")} onEdit={() => onEdit("media")} editLabel={editLabel(t("videoAndDocuments"))}>
                <MediaSummary videoValue={videoValue} documentNames={data.documents.map((doc) => doc.file_name)} />
            </PreviewCard>

            <PreviewCard title={t("seoSettings")} isEmpty={false} onEdit={() => onEdit("seo")} editLabel={editLabel(t("seoSettings"))}>
                <SeoLanguagePreview data={data} kind="property" languages={languages} translations={translations} selectedLanguage={selectedLanguage} onEditSeo={() => onEdit("seo")} onAddOgFile={onAddOgFile} />
            </PreviewCard>
        </div>
    );
};

export default PropertyListingPreview;
