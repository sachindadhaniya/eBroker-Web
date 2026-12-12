import { ReactSVG } from "react-svg";
import Image from "next/image";
import { useTranslation } from "../context/TranslationContext";
import { getDisplayValueForOption, getParameterRawValue, isNonEmptyParameter } from "@/utils/helperFunction";
import { resolveMediaUrl, isCrossOriginUrl } from "@/utils/apiBase";
import Link from "next/link";

const isSvg = (url) => typeof url === "string" && url.split("?")[0].toLowerCase().endsWith(".svg");
const getFacilityImage = (elem) => elem?.image || elem?.outdoorfacilities?.image || elem?.outdoor_facility?.image || "";
const getFacilityName = (elem) => elem?.translated_name || elem?.name || elem?.outdoorfacilities?.name || elem?.outdoor_facility?.name || "";

const renderIcon = (imgSrc, altText, keyPrefix) => {
  const resolvedSrc = resolveMediaUrl(imgSrc);
  if (isSvg(resolvedSrc) && !isCrossOriginUrl(resolvedSrc)) {
    return (
      <ReactSVG
        src={resolvedSrc}
        beforeInjection={(svg) => {
          svg.removeAttribute("width");
          svg.removeAttribute("height");
          svg.setAttribute("style", `height: 100%; width: 100%; max-width: 100%; max-height: 100%; display: block;`);
          svg.style.color = "var(--facilities-icon-color)";
          svg.querySelectorAll("path,text,tspan,circle,rect,line,polyline,polygon").forEach((el) => {
            const strokeAttr = el.getAttribute("stroke") || svg.getAttribute("stroke");
            const fillAttr = el.getAttribute("fill") || svg.getAttribute("fill");
            const hasStroke = Boolean(strokeAttr && strokeAttr !== "none");
            if (fillAttr === "none" && !hasStroke) {
              return;
            }
            if (fillAttr === "none" || (hasStroke && !fillAttr)) {
              el.style.stroke = "var(--facilities-icon-color)";
              el.style.fill = "none";
            } else {
              el.style.fill = "var(--facilities-icon-color)";
            }
          });
        }}
        fallback={() => (
          <span className="text-sm font-semibold text-gray-400">#</span>
        )}
        className="flex h-7 w-7 items-center justify-center object-cover"
        alt={altText}
      />
    );
  } else if (resolvedSrc) {
    return (
      <Image
        src={resolvedSrc}
        alt={altText}
        width={24}
        height={24}
        unoptimized
        className="h-6 w-6 object-contain"
        onError={(e) => { e.currentTarget.style.display = "none"; }}
      />
    );
  }
  return (
    <span className="text-sm font-semibold text-gray-400">#</span>
  );
};

const AREA_UNIT_LABELS = {
  SQFT: "Sq.Ft",
  SQ_FT: "Sq.Ft",
  SQYD: "Sq.Yd",
  SQYD_VAAR: "Sq.Yd (Vaar)",
  SQM: "Sq.M",
  SQ_M: "Sq.M",
  ACRE: "Acre",
  GUNTHA: "Guntha",
  VIGHA_GUJ: "Vigha",
  HECTARE: "Hectare",
};

const formatAreaUnitLabel = (rawUnit) => {
  if (!rawUnit || typeof rawUnit !== "string") return "Sq.Ft";
  const key = rawUnit.trim().toUpperCase();
  return AREA_UNIT_LABELS[key] || rawUnit.trim();
};

const formatParameterDisplayValue = (elem, parentData) => {
  const displayVal = getDisplayValueForOption(elem);
  if (displayVal === null || displayVal === undefined || displayVal === "") return displayVal;
  const rawStr = String(displayVal).trim();
  const paramName = String(elem?.translated_name || elem?.name || "").toLowerCase();
  const isAreaParam = /(area|carpet|built[\s-]*up|super\s*built|plot\s*size|land\s*size|sqft|sq\.?\s*ft|sq\.?\s*yd|sq\.?\s*m)/i.test(paramName);
  const isPurelyNumeric = /^[\d,]+(\.\d+)?$/.test(rawStr);
  if (isAreaParam && isPurelyNumeric) {
    const rawUnit =
      elem?.unit ||
      elem?.area_unit ||
      parentData?.display_area_unit ||
      parentData?.area_unit ||
      parentData?.total_land_area_unit ||
      parentData?.land_legal_data?.display_area_unit;
    return `${rawStr} ${formatAreaUnitLabel(rawUnit)}`;
  }
  return displayVal;
};

const FeaturesAmenities = ({ data, themeEnabled, DistanceSymbol }) => {
  const t = useTranslation();

  // Check if parameters exist and have non-empty values
  const hasParameters =
    data?.parameters?.length > 0 &&
    data.parameters.some((elem) => isNonEmptyParameter(elem));

  // Check if facilities exist and have distance values
  const hasFacilities =
    data?.assign_facilities?.length > 0 &&
    data.assign_facilities.some(
      (elem) =>
        elem.distance !== null && elem.distance !== "" && elem.distance !== 0,
    );

  return (
    <>
      {/* Parameters Section */}
      {hasParameters && (
        <div className="bg-card border border-border shadow-card mb-7 flex flex-col rounded-2xl overflow-hidden">
          <div className="text-foreground border-b border-border p-5 text-base font-bold md:text-xl">
            {t("feature&Amenities")}
          </div>
          <div className="p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-6 xl:grid-cols-4">
              {data.parameters.map((elem, index) => {
                const rawVal = getParameterRawValue(elem);
                return isNonEmptyParameter(elem) ? (
                  <div key={index} className="flex flex-row items-center gap-3.5">
                    <div className="flex h-11 w-11 min-w-11 items-center justify-center rounded-xl primaryBackgroundBg border border-border">
                      {renderIcon(elem?.image, elem?.name || `Feature ${index + 1}`, `param-${index}`)}
                    </div>
                    <div className="text-foreground flex flex-col overflow-hidden text-sm sm:text-base">
                      <span className="font-medium text-xs text-muted-foreground">{elem?.translated_name || elem?.name}</span>
                      <span className="truncate font-semibold text-foreground">
                        {rawVal &&
                          typeof rawVal === "string" &&
                          rawVal.startsWith("https://") ? (
                          <Link
                            href={rawVal || "#"}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline"
                          >
                            {rawVal}
                          </Link>
                        ) : (
                          <>
                            {formatParameterDisplayValue(elem, data)}
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                ) : null;
              })}
            </div>
          </div>
        </div>
      )}

      {/* Facilities Section */}
      {hasFacilities && (
        <div className="bg-card border border-border shadow-card mb-7 flex flex-col rounded-2xl overflow-hidden">
          <div className="text-foreground border-b border-border p-5 text-base font-bold md:text-xl">
            {t("OTF")}
          </div>
          <div className="p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-6 xl:grid-cols-4">
              {data.assign_facilities.map((elem, index) => {
                const facImg = getFacilityImage(elem);
                const facName = getFacilityName(elem);
                return elem.distance !== "" && elem.distance !== 0 ? (
                  <div key={index} className="flex flex-row items-center gap-3.5">
                    <div className="border border-border primaryBackgroundBg flex h-11 w-11 min-w-11 items-center justify-center rounded-xl">
                      {renderIcon(facImg, facName || `Facility ${index + 1}`, `fac-${index}`)}
                    </div>
                    <div className="text-foreground flex flex-col overflow-hidden text-sm sm:text-base">
                      <span className="font-medium text-xs text-muted-foreground">{facName}</span>
                      <span className="truncate font-semibold text-foreground">
                        {elem.distance}{" "}
                        {elem.distance > 1
                          ? t(DistanceSymbol + "s")
                          : t(DistanceSymbol)}
                      </span>
                    </div>
                  </div>
                ) : null;
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FeaturesAmenities;
