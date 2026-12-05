"use client";

import { useState } from "react";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { BiX, BiMap, BiCaretDown, BiPurchaseTagAlt, BiBadgeCheck } from "react-icons/bi";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import translateIcon from "@/assets/agentFilterTranslate.svg";
import propertiesIcon from "@/assets/dashboard-icons/propertiesIcon.svg";
import { useTranslation } from "../context/TranslationContext";
import { getAgentFilterOptionsApi } from "@/api/apiRoutes";
import { useAgentFilterField } from "@/hooks/useAgentFilterField";
import AgentFilterOptionSection from "./AgentFilterOptionSection";

const agentFilterOptionsQueryKey = ["agentFilterOptions"];

const AgentSideFilter = ({
  onFilterApply,
  handleClearFilter,
  currentFilters = {},
  isMobileSheet = false,
  setIsFilterSheetOpen,
}) => {
  const t = useTranslation();

  // Single combined call (offset/limit, no `field`) returns all 3 sections at
  // once — { service_areas: {options,total}, languages: {...}, property_categories: {...} }.
  // staleTime 0 + refetchOnMount "always" — the sheet unmounts on close, so this
  // refetches live data every time it's reopened instead of serving a stale cache.
  const optionsQuery = useQuery({
    queryKey: agentFilterOptionsQueryKey,
    queryFn: async () => {
      const res = await getAgentFilterOptionsApi({ offset: 0, limit: 20 });
      return res?.data || {};
    },
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
  });

  const serviceAreaField = useAgentFilterField("service_areas", {
    topOptions: optionsQuery.data?.service_areas?.options || [],
    topTotal: optionsQuery.data?.service_areas?.total ?? null,
  });
  const languageField = useAgentFilterField("languages", {
    topOptions: optionsQuery.data?.languages?.options || [],
    topTotal: optionsQuery.data?.languages?.total ?? null,
  });
  const categoryField = useAgentFilterField("property_categories", {
    topOptions: optionsQuery.data?.property_categories?.options || [],
    topTotal: optionsQuery.data?.property_categories?.total ?? null,
  });

  const propertyTypeOptions = [
    { value: "all", label: t("any") },
    { value: 0, label: t("forSell") },
    { value: 1, label: t("forRent") },
  ];

  const propertyTypeFromFilters = (filters) =>
    filters.property_type === 0 || filters.property_type === 1 ? filters.property_type : "all";

  const [serviceAreas, setServiceAreas] = useState(currentFilters.service_area || []);
  const [languages, setLanguages] = useState(currentFilters.language || []);
  const [isVerified, setIsVerified] = useState(Boolean(currentFilters.is_verified));
  const [minExperience, setMinExperience] = useState(currentFilters.min_experience || "");
  const [propertyType, setPropertyType] = useState(propertyTypeFromFilters(currentFilters));
  const [categoryIds, setCategoryIds] = useState(
    Array.isArray(currentFilters.category_id)
      ? currentFilters.category_id
      : currentFilters.category_id != null
        ? [currentFilters.category_id]
        : []
  );
  const [prevFilters, setPrevFilters] = useState(currentFilters);

  // Keep local state in sync when the sheet is reopened with different currentFilters —
  // adjusted during render rather than in an effect, so it can't lag a frame behind.
  if (currentFilters !== prevFilters) {
    setPrevFilters(currentFilters);
    setServiceAreas(currentFilters.service_area || []);
    setLanguages(currentFilters.language || []);
    setIsVerified(Boolean(currentFilters.is_verified));
    setMinExperience(currentFilters.min_experience || "");
    setPropertyType(propertyTypeFromFilters(currentFilters));
    setCategoryIds(
      Array.isArray(currentFilters.category_id)
        ? currentFilters.category_id
        : currentFilters.category_id != null
          ? [currentFilters.category_id]
          : []
    );
  }

  const toggleValue = (list, setList, value) => {
    setList(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
  };

  const buildFilterPayload = () => ({
    service_area: serviceAreas,
    language: languages,
    is_verified: isVerified || undefined,
    min_experience: minExperience ? Number(minExperience) : undefined,
    property_type: propertyType === "all" ? undefined : propertyType,
    category_id: categoryIds,
  });

  // One removable chip per active filter value, shown in the "Your Filter" summary.
  // Category ids are resolved to names via the loaded options; an id whose page
  // hasn't loaded falls back to the raw id rather than rendering blank.
  const categoryLabel = (id) =>
    categoryField.options.find((option) => option.id === id)?.name ?? id;

  const activeFilterChips = [
    ...serviceAreas.map((value) => ({
      key: `area-${value}`,
      label: value,
      onRemove: () => toggleValue(serviceAreas, setServiceAreas, value),
    })),
    ...languages.map((value) => ({
      key: `language-${value}`,
      label: value,
      onRemove: () => toggleValue(languages, setLanguages, value),
    })),
    ...(propertyType !== "all"
      ? [{
        key: "propertyType",
        label: propertyType === 0 ? t("forSell") : t("forRent"),
        onRemove: () => setPropertyType("all"),
      }]
      : []),
    ...categoryIds.map((id) => ({
      key: `category-${id}`,
      label: categoryLabel(id),
      onRemove: () => toggleValue(categoryIds, setCategoryIds, id),
    })),
    ...(minExperience
      ? [{
        key: "experience",
        label: `${minExperience}+ ${t("yrs")}`,
        onRemove: () => setMinExperience(""),
      }]
      : []),
    ...(isVerified
      ? [{ key: "verified", label: t("verifiedAgentsOnly"), onRemove: () => setIsVerified(false) }]
      : []),
  ];

  const isAnyFilterApplied = activeFilterChips.length > 0;

  const handleClearFilterClick = () => {
    setServiceAreas([]);
    setLanguages([]);
    setIsVerified(false);
    setMinExperience("");
    setPropertyType("all");
    setCategoryIds([]);
    handleClearFilter?.();
    // Clear All sits inside the panel now, so it resets in place rather than closing the sheet.
  };

  const handleApplyFilter = () => {
    onFilterApply?.(buildFilterPayload());
    if (isMobileSheet) setIsFilterSheetOpen?.(false);
  };

  const renderTriggerContent = (icon, title, subtitle) => (
    <>
      <span className="primaryBgLight12 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12">
        {icon}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-start">
        <span className="brandColor text-sm font-bold sm:text-base">{title}</span>
        {subtitle && <span className="leadColor text-xs font-medium sm:text-sm">{subtitle}</span>}
      </span>
      <BiCaretDown className="leadColor h-5 w-5 shrink-0 transition-transform duration-200 sm:h-6 sm:w-6" />
    </>
  );

  return (
    <div className={`flex ${isMobileSheet ? "h-full justify-around" : "h-fit"} flex-col overflow-hidden rounded-2xl bg-card text-card-foreground shadow-card border border-border`}>
      {/* Header */}
      <div className="newBorderColor flex items-center justify-between border-b p-3 sm:p-4">
        <h2 className="brandColor text-lg font-bold sm:text-xl">{t("filter")}</h2>
        {isMobileSheet && (
          <button
            type="button"
            onClick={() => setIsFilterSheetOpen?.(false)}
            className="leadColor flex items-center justify-center rounded-xl bg-muted p-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={t("close")}
          >
            <BiX className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="flex-grow overflow-y-auto">
        {/* Your Filter — every active value as a removable chip */}
        {isAnyFilterApplied && (
          <div className="primaryBgLight08 newBorderColor flex flex-col gap-3 border-b p-3 sm:gap-4 sm:p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="brandColor text-sm font-bold">{t("yourFilter")}</span>
                <span className="primaryBg flex h-5 w-5 items-center justify-center rounded-full text-xs font-medium text-primary-foreground">
                  {activeFilterChips.length}
                </span>
              </div>
              <button
                type="button"
                onClick={handleClearFilterClick}
                className="text-destructive text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
              >
                {t("clearAll")}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {activeFilterChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={chip.onRemove}
                  aria-label={`${t("remove")} ${chip.label}`}
                  className="newBorderColor leadColor flex items-center gap-1 rounded-full border-[0.5px] bg-card px-3 py-1 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="max-w-48 truncate">{chip.label}</span>
                  <BiX className="h-4 w-4 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        <Accordion type="multiple" defaultValue={["serviceAreas"]}>
          {/* Service Areas */}
          <AccordionItem value="serviceAreas" className="newBorderColor border-b-0 border-t px-3 sm:px-4">
            <AccordionTrigger className="gap-2 py-3 hover:no-underline sm:py-4">
              {renderTriggerContent(
                <BiMap className="primaryColor h-6 w-6" />,
                t("serviceAreas"),
                serviceAreaField.total != null ? `${serviceAreaField.total} ${t("options")}` : null
              )}
            </AccordionTrigger>
            <AccordionContent>
              <AgentFilterOptionSection
                searchPlaceholder={t("searchServiceAreas")}
                search={serviceAreaField.search}
                options={serviceAreaField.options}
                total={serviceAreaField.total}
                isLoading={optionsQuery.isLoading || serviceAreaField.isLoading}
                hasMore={serviceAreaField.hasMore}
                onSearchChange={serviceAreaField.onSearchChange}
                onClearSearch={serviceAreaField.onClearSearch}
                onLoadMore={serviceAreaField.onLoadMore}
                selectedValues={serviceAreas}
                onToggle={(value) => toggleValue(serviceAreas, setServiceAreas, value)}
                getOptionKey={(option) => option}
                getOptionLabel={(option) => option}
              />
            </AccordionContent>
          </AccordionItem>

          {/* Languages */}
          <AccordionItem value="languages" className="newBorderColor border-b-0 border-t px-3 sm:px-4">
            <AccordionTrigger className="gap-2 py-3 hover:no-underline sm:py-4">
              {renderTriggerContent(
                <Image src={translateIcon.src} alt="" width={24} height={24} />,
                t("languagesSpoken"),
                languageField.total != null ? `${languageField.total} ${t("options")}` : null
              )}
            </AccordionTrigger>
            <AccordionContent>
              <AgentFilterOptionSection
                searchPlaceholder={t("searchLanguage")}
                search={languageField.search}
                options={languageField.options}
                total={languageField.total}
                isLoading={optionsQuery.isLoading || languageField.isLoading}
                hasMore={languageField.hasMore}
                onSearchChange={languageField.onSearchChange}
                onClearSearch={languageField.onClearSearch}
                onLoadMore={languageField.onLoadMore}
                selectedValues={languages}
                onToggle={(value) => toggleValue(languages, setLanguages, value)}
                getOptionKey={(option) => option}
                getOptionLabel={(option) => option}
              />
            </AccordionContent>
          </AccordionItem>

          {/* Property Type */}
          <AccordionItem value="propertyType" className="newBorderColor border-b-0 border-t px-3 sm:px-4">
            <AccordionTrigger className="gap-2 py-3 hover:no-underline sm:py-4">
              {renderTriggerContent(
                <Image src={propertiesIcon.src} alt="" width={24} height={24} />,
                t("propertyType"),
                t("sellOrRent")
              )}
            </AccordionTrigger>
            <AccordionContent>
              <div className="newBorderColor flex items-center overflow-hidden rounded-xl border">
                {propertyTypeOptions.map((option, index) => (
                  <button
                    key={String(option.value)}
                    type="button"
                    onClick={() => setPropertyType(option.value)}
                    aria-pressed={propertyType === option.value}
                    className={`flex-1 p-2.5 text-sm font-bold transition-colors sm:p-3 sm:text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${index < propertyTypeOptions.length - 1 ? "newBorderColor border-e" : ""
                      } ${propertyType === option.value ? "brandBg text-primary-foreground" : "leadColor bg-card"}`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Categories */}
          <AccordionItem value="categories" className="newBorderColor border-b-0 border-t px-3 sm:px-4">
            <AccordionTrigger className="gap-2 py-3 hover:no-underline sm:py-4">
              {renderTriggerContent(
                <BiPurchaseTagAlt className="primaryColor h-6 w-6" />,
                t("propertiesCategory"),
                categoryField.total != null ? `${categoryField.total} ${t("options")}` : null
              )}
            </AccordionTrigger>
            <AccordionContent>
              <AgentFilterOptionSection
                searchPlaceholder={t("searchCategories")}
                search={categoryField.search}
                options={categoryField.options}
                total={categoryField.total}
                isLoading={optionsQuery.isLoading || categoryField.isLoading}
                hasMore={categoryField.hasMore}
                onSearchChange={categoryField.onSearchChange}
                onClearSearch={categoryField.onClearSearch}
                onLoadMore={categoryField.onLoadMore}
                selectedValues={categoryIds}
                onToggle={(id) => toggleValue(categoryIds, setCategoryIds, id)}
                getOptionKey={(option) => option.id}
                getOptionLabel={(option) => option.name}
              />
            </AccordionContent>
          </AccordionItem>

          {/* Min Experience */}
          <AccordionItem value="experience" className="newBorderColor border-b-0 border-t px-3 sm:px-4">
            <AccordionTrigger className="gap-2 py-3 hover:no-underline sm:py-4">
              {renderTriggerContent(<BiPurchaseTagAlt className="primaryColor h-6 w-6" />, t("yearsOfExperience"), t("minimumExperience"))}
            </AccordionTrigger>
            <AccordionContent>
              <Input
                type="number"
                min="0"
                value={minExperience}
                onChange={(e) => setMinExperience(e.target.value)}
                placeholder={t("minimumYears")}
                className="primaryBackgroundBg leadColor newBorderColor h-11 rounded-lg border focus-visible:!ring-0"
              />
            </AccordionContent>
          </AccordionItem>

          {/* Verified Only */}
          <AccordionItem value="verified" className="newBorderColor border-b-0 border-t px-3 sm:px-4">
            <div className="flex items-center gap-3 py-3 sm:py-4">
              <span className="primaryBgLight12 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg sm:h-12 sm:w-12">
                <BiBadgeCheck className="primaryColor h-6 w-6" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="brandColor text-sm font-bold sm:text-base">
                  {t("verifiedAgentsOnly")}
                </span>
                <span className="leadColor text-xs font-medium sm:text-sm">
                  {t("showOnlyVerifiedAgents")}
                </span>
              </span>
              <Switch
                checked={isVerified}
                onCheckedChange={setIsVerified}
                className="data-[state=checked]:primaryBg"
                thumbClassName="data-[state=unchecked]:translate-x-0 rtl:data-[state=checked]:-translate-x-4"
              />
            </div>
          </AccordionItem>
        </Accordion>
      </div>

      {/* Footer / Apply Button — Clear All lives in the "Your Filter" summary above */}
      <div className="mt-auto p-3 sm:p-4">
        <button
          type="button"
          onClick={handleApplyFilter}
          className="brandBg hover:primaryBg flex h-12 w-full items-center justify-center rounded-xl text-primary-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="text-sm font-medium sm:text-base">{t("applyFilter")}</span>
        </button>
      </div>
    </div>
  );
};

export default AgentSideFilter;
