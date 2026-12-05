import { useEffect, useState } from "react";
import NewBreadcrumb from "../breadcrumb/NewBreadCrumb";
import { useTranslation } from "../context/TranslationContext";
import { useRouter } from "next/router";
import { useFormatPriceAbbreviated, truncate } from "@/utils/helperFunction";
import { getListingCurrencyCode, getListingCurrencySymbol } from "@/utils/listingCurrencyHelpers";
import { useFormatPrice } from "@/hooks/useFormatPrice";
import { comparePropertiesAPI } from "@/api/apiRoutes";
import ReusableTable from "../ui/reusable-table";
import { useSelector } from "react-redux";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import CardSvgIcon from "../cards/CardSvgIcon";
import { featuredIcon } from "@/assets/svg";
import toast from "react-hot-toast";

const CompareProperty = () => {
  const t = useTranslation();
  const formatPriceAbbreviated = useFormatPriceAbbreviated();
  const router = useRouter();
  const { lang, slug } = router?.query;

  const slugString = Array.isArray(slug) ? slug[0] : slug || "";
  const [sourcePropertyId, targetPropertyId] = slugString.split("-vs-");

  const [properties, setProperties] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const systemSettingsData = useSelector((state) => state?.WebSettings?.data);
  const DistanceSymbol = systemSettingsData?.distance_option || "km";
  const language = useSelector((state) => state.LanguageSettings?.active_language);
  const { formatPrice } = useFormatPrice();

  const fetchPropertiesData = async () => {
    try {
      const res = await comparePropertiesAPI({
        source_property_id: sourcePropertyId,
        target_property_id: targetPropertyId,
      });
      if (!res?.error) {
        setProperties(res?.data || {});
      }
    } catch (err) {
      toast.error(err?.message);
      setError("Failed to fetch properties");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sourcePropertyId && targetPropertyId) {
      fetchPropertiesData();
    }
  }, [sourcePropertyId, targetPropertyId, language]);

  // Helper: get facility value as tags or string
  const getFacilityValue = (
    property,
    facilityName,
    defaultValue = t("n/a"),
  ) => {
    const facility = property.facilities?.find((f) => f.name === facilityName);
    if (!facility) return defaultValue;
    let value = facility.translated_value;
    const fallbackValue = facility.value || defaultValue;

    if (
      value === null ||
      value === undefined ||
      (Array.isArray(value) && value.length === 0) ||
      (typeof value === "string" && value.trim() === "")
    ) {
      return truncate(fallbackValue, 20) || defaultValue;
    }

    // Handle array values (checkbox type)
    if (Array.isArray(value)) {
      return (
        <div className="flex flex-wrap gap-1">
          {value.map((item, idx) => (
            <span
              key={idx}
              className="primaryBg primaryTextColor inline-flex rounded-lg px-2 py-1 text-center text-xs font-medium md:rounded-xl"
            >
              {truncate(item, 20)}
            </span>
          ))}
        </div>
      );
    }

    // Handle JSON string values
    if (
      typeof value === "string" &&
      (value.startsWith("[") || value.startsWith("{"))
    ) {
      try {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) {
          return (
            <div className="flex flex-wrap gap-1">
              {parsed.map((item, idx) => (
                <span
                  key={idx}
                  className="primaryBg primaryTextColor inline-block rounded-full px-2 py-1 text-xs font-medium"
                >
                  {truncate(item, 20)}
                </span>
              ))}
            </div>
          );
        }
        if (typeof parsed === "object") {
          const values = Object.values(parsed).filter(Boolean);
          return (
            <div className="flex flex-wrap gap-1">
              {values.map((item, idx) => (
                <span
                  key={idx}
                  className="primaryBg primaryTextColor inline-block rounded-full px-2 py-1 text-xs font-medium"
                >
                  {truncate(item, 20)}
                </span>
              ))}
            </div>
          );
        }
      } catch {
        // If parsing fails, return the original value
      }
    }


    // Handle quoted string values
    if (
      typeof value === "string" &&
      value.includes(",")
    ) {
      try {
        const valuesArray = value.split(",");
        return (
          <div className="flex flex-wrap gap-1">
            {valuesArray.map((item, idx) => (
              <span
                key={idx}
                className="primaryBg primaryTextColor inline-block rounded-full px-2 py-1 text-xs font-medium"
              >
                {truncate(item, 20)}
              </span>
            ))}
          </div>
        );
      } catch {
        value = value.slice(1, -1);
      }
    }

    return truncate(value, 20) || defaultValue;
  };

  const formatListingDate = (dateString) => {
    if (!dateString) return t("recentlyAdded");
    const date = new Date(dateString);
    const now = new Date();
    const months = Math.floor((now - date) / (1000 * 60 * 60 * 24 * 30));
    return `${months} ${t("monthsAgo")}`;
  };

  // Table data construction
  let tableRows = [];
  if (properties?.source_property && properties?.target_property) {
    const source = properties.source_property;
    const target = properties.target_property;

    // Basic property information rows
    tableRows = [
      {
        label: t("propertyName"),
        propertyA: source?.translated_title || source?.title || t("n/a"),
        propertyB: target?.translated_title || target?.title || t("n/a"),
      },
      {
        label: t("locationName"),
        propertyA: `${source?.city || t("n/a")}, ${source?.state || ""}, ${source?.country || ""}`,
        propertyB: `${target?.city || t("n/a")}, ${target?.state || ""}, ${target?.country || ""}`,
      },
      {
        label: t("listingDate"),
        propertyA: formatListingDate(source?.created_at) || t("n/a"),
        propertyB: formatListingDate(target?.created_at) || t("n/a"),
      },
      {
        label: t("price"),
        propertyA: formatPrice(source?.price, getListingCurrencyCode(source), getListingCurrencySymbol(source)),
        propertyB: formatPrice(target?.price, getListingCurrencyCode(target), getListingCurrencySymbol(target)),
      },
      {
        label: t("propertyViews"),
        propertyA: source?.total_views || "0",
        propertyB: target?.total_views || "0",
      },
      {
        label: t("propertyLikes"),
        propertyA: source?.total_likes || "0",
        propertyB: target?.total_likes || "0",
      },
    ];

    // Add facility comparison rows
    const allFacilityNames = Array.from(
      new Set([
        ...(source.facilities || []).map((f) => f.translated_name || f.name),
        ...(target.facilities || []).map((f) => f.translated_name || f.name),
      ]),
    ).sort();

    allFacilityNames.forEach((facilityName) => {
      tableRows.push({
        label: facilityName?.translated_name || facilityName?.name || facilityName,
        propertyA: getFacilityValue(source, facilityName, t("n/a")),
        propertyB: getFacilityValue(target, facilityName, t("n/a")),
      });
    });

    // Add nearby places comparison rows
    const sourceNearby = source.near_by_places || [];
    const targetNearby = target.near_by_places || [];

    if (sourceNearby.length || targetNearby.length) {
      const allPlaceNames = Array.from(
        new Set([
          ...sourceNearby.map((p) => p.translated_name),
          ...targetNearby.map((p) => p.translated_name),
        ]),
      ).sort();

      const getPlaceDistance = (places, name) => {
        const place = places.find((p) => p.translated_name === name);
        return place ? `${place.distance} ${DistanceSymbol}` : t("n/a");
      };

      allPlaceNames.forEach((placeName) => {
        tableRows.push({
          label: placeName?.translated_name || placeName?.name || placeName,
          propertyA: getPlaceDistance(sourceNearby, placeName),
          propertyB: getPlaceDistance(targetNearby, placeName),
        });
      });
    }
  }

  // Table columns configuration for ReusableTable
  const columns = [
    {
      header: t("comparisonDetails"),
      accessor: "label",
      align: "left",
      className: "font-bold w-1/3 text-base",
    },
    {
      header: <span className="text-nowrap text-base font-bold">{t("propertyA")}</span>,
      accessor: "propertyA",
      align: "left",
      className: "w-1/3",
      renderCell: (row) => (
        <div className="text-left text-base">
          {typeof row.propertyA === "string" ? row.propertyA : row.propertyA}
        </div>
      ),
    },
    {
      header: <span className="text-nowrap text-base font-bold">{t("propertyB")}</span>,
      accessor: "propertyB",
      align: "left",
      className: "w-1/3",
      renderCell: (row) => (
        <div className="text-left text-base">
          {typeof row.propertyB === "string" ? row.propertyB : row.propertyB}
        </div>
      ),
    },
  ];

  // Loading skeleton data for table
  const loadingData = Array(8)
    .fill(0)
    .map((_, idx) => ({
      label: <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />,
      propertyA: (
        <div className="h-4 w-full animate-pulse rounded bg-muted" />
      ),
      propertyB: (
        <div className="h-4 w-full animate-pulse rounded bg-muted" />
      ),
    }));

  return (
    <section id="compare-property">
      <NewBreadcrumb
        title={t("compareProperties")}
        items={[
          {
            href: `/compare-properties/${slug}?lang=${lang}`,
            label: t("compareProperties"),
          },
        ]}
      />
      <div className="container mx-auto py-10 md:py-[60px]">
        {loading ? (
          <div className="flex flex-col gap-8 px-4">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="compare-property-card bg-card border-border flex animate-pulse flex-col lg:flex-row gap-4 rounded-2xl border p-4 md:p-6 shadow-card"
                >
                  <div className="compare-property-image h-48 w-full rounded-xl bg-muted" />
                  <div className="flex w-full flex-col gap-3">
                    <div className="h-10 w-full rounded-xl bg-muted" />
                    <div className="flex flex-col gap-2 rounded-xl border border-border bg-background p-4">
                      <div className="h-5 w-1/2 rounded-lg bg-muted" />
                      <div className="h-6 w-3/4 rounded-lg bg-muted" />
                      <div className="flex justify-between pt-2">
                        <span className="h-5 w-24 rounded bg-muted" />
                        <span className="h-5 w-16 rounded-full bg-muted" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {/* Loading Table - Desktop */}
            <div className="hidden md:block">
              <ReusableTable
                columns={columns}
                data={loadingData}
                isLoading={false}
                tableClassName="rounded-2xl border border-border"
                headerClassName="[&_tr]:!brandBg [&_tr_th]:!text-white"
                rowClassName={(_, idx) =>
                  idx % 2 === 1 ? "primaryBackgroundBg" : "bg-card"
                }
              />
            </div>

            {/* Loading Cards - Mobile */}
            <div className="block space-y-4 md:hidden">
              {Array(8)
                .fill(0)
                .map((_, idx) => (
                  <div
                    key={idx}
                    className={`border border-border animate-pulse rounded-2xl p-4 ${idx % 2 === 1 ? "primaryBackgroundBg" : "bg-card"
                      }`}
                  >
                    <div className="mb-3 h-4 w-1/2 rounded bg-muted" />
                    <div className="space-y-3">
                      <div className="flex flex-col gap-2">
                        <div className="h-6 w-20 rounded bg-muted" />
                        <div className="h-4 w-full rounded bg-muted" />
                      </div>
                      <div className="flex flex-col gap-2">
                        <div className="h-6 w-20 rounded bg-muted" />
                        <div className="h-4 w-full rounded bg-muted" />
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ) : error ||
          !properties?.source_property ||
          !properties?.target_property ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
            <h3 className="text-xl font-semibold text-destructive">
              {error || t("comparePropertiesError")}
            </h3>
            <button
              className="mt-4 rounded-xl primaryBg px-5 py-2.5 text-sm font-semibold text-white shadow-soft-xs transition-all duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => router.back()}
            >
              {t("goBack") || "Go Back"}
            </button>
          </div>
        ) : (
          <div className="px-4">
            {/* Property Cards */}
            <div className="mb-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {[properties.source_property, properties.target_property].map(
                (prop, idx) => (
                  <div
                    key={idx}
                    className="bg-card border border-border shadow-card hover:shadow-card-hover transition-all duration-200 flex flex-col gap-4 rounded-2xl p-4 lg:flex-row md:p-5"
                  >
                    <div className="relative h-[240px] w-full lg:w-[240px] shrink-0 overflow-hidden rounded-xl">
                      <ImageWithPlaceholder
                        src={prop?.title_image}
                        alt={prop?.translated_title || prop.title}
                        className="h-full w-full rounded-xl object-cover transition-transform duration-300 hover:scale-105"
                        loading="lazy"
                      />
                      {prop.promoted && (
                        <span className="absolute bottom-3 start-3 z-20 flex items-center gap-1.5 rounded-lg bg-black/75 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                          <div className="h-4 w-4">{featuredIcon()}</div>
                          {t("featured")}
                        </span>
                      )}
                    </div>
                    <div className="flex w-full min-w-0 flex-col gap-3">
                      <div className="brandBg w-full rounded-xl px-4 py-2 text-sm font-semibold text-white md:text-base">
                        {idx === 0 ? t("propertyA") : t("propertyB")}
                      </div>
                      <div className="border border-border flex flex-1 flex-col justify-between rounded-xl bg-background">
                        <div className="flex flex-col gap-2.5 p-3.5 md:p-4">
                          <div className="flex justify-between gap-2 items-center">
                            <div className="flex gap-2 items-center w-fit px-2.5 py-1.5 rounded-lg primaryBackgroundBg border border-border/60">
                              <CardSvgIcon
                                src={prop?.category?.image}
                                alt={prop?.category?.translated_name || prop?.category?.name || 'parameter icon'}
                              />
                              <span className="text-xs font-semibold text-muted-foreground">
                                {prop?.category?.translated_name || prop?.category?.name}
                              </span>
                            </div>
                            <div
                              className={`${prop.property_type === "rent"
                                ? "primaryRentBg primaryRentText"
                                : "primarySellBg primarySellText"
                                } flex items-center justify-center rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide`}
                            >
                              {t(prop.property_type)}
                            </div>
                          </div>
                          <div className="text-foreground flex items-center justify-between text-base font-bold capitalize">
                            <span className="line-clamp-1">{prop.translated_title || prop.title}</span>
                          </div>
                          <div className="flex w-fit items-center">
                            <span className="text-xs line-clamp-1 text-muted-foreground font-medium md:text-sm">
                              {(prop?.city ? prop.city + ", " : "") +
                                (prop?.state ? prop.state + ", " : "") +
                                (prop?.country || "")}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-1 w-full items-center px-4 py-3 border-t border-border bg-card/50 rounded-b-xl">
                          <span className="text-lg font-bold text-foreground">
                            {formatPrice(prop.price, getListingCurrencyCode(prop), getListingCurrencySymbol(prop))}
                          </span>
                          <span className="text-sm leading-none truncate font-normal text-muted-foreground">{prop?.property_type === "rent" && prop?.rentduration ? "/ " + t(prop?.rentduration?.toLowerCase()) : ""}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ),
              )}
            </div>

            {/* Comparison Table - Desktop */}
            <div className="hidden md:block rounded-2xl overflow-hidden border border-border shadow-card bg-card">
              <ReusableTable
                parentclassname="rounded-2xl"
                columns={columns}
                data={tableRows}
                isLoading={false}
                emptyMessage={t("noDataAvailable")}
                tableClassName="rounded-b-2xl"
                headerClassName="[&_tr]:!brandBg [&_tr_th]:!text-white"
                rowClassName={(_, idx) =>
                  idx % 2 === 1 ? "primaryBackgroundBg" : "bg-card"
                }
              />
            </div>

            {/* Mobile Comparison Cards */}
            <div className="block md:hidden">
              <div className="rounded-2xl overflow-hidden border border-border shadow-card">
                <div className="px-4 py-4 font-bold text-base brandBg text-white">{t("comparisonDetails")}</div>
                {tableRows.map((row, idx) => (
                  <div
                    key={idx}
                    className={`border-border ${idx === tableRows.length - 1 ? "rounded-b-2xl" : "border-b"} p-4 ${idx % 2 === 1 ? "primaryBackgroundBg" : "bg-card"
                      }`}
                  >
                    <h3 className="text-foreground mb-3 text-start text-base font-semibold pb-2 border-b border-border">
                      {typeof row.label === "string" ? row.label : ""}
                    </h3>
                    <div className="space-y-3">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex justify-between items-center gap-2 border-b border-border/60 pb-2">
                          <span className="text-foreground w-full text-start py-1 text-sm text-nowrap font-bold">
                            {t("propertyA")}
                          </span>
                          <div className="text-sm text-muted-foreground w-full text-start">
                            {typeof row.propertyA === "string" ? row.propertyA : row.propertyA}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <div className={`flex justify-between items-center gap-2 ${idx < tableRows.length - 1 ? "border-b border-border/60" : ""} pb-2`}>
                          <span className="text-foreground w-full text-start py-1 text-sm font-bold">
                            {t("propertyB")}
                          </span>
                          <div className="text-sm text-muted-foreground break-words w-full text-start">
                            {typeof row.propertyB === "string" ? row.propertyB : row.propertyB}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default CompareProperty;
