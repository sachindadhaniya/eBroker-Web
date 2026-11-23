import { ReactSVG } from "react-svg";
import { useTranslation } from "../context/TranslationContext";
import { getDisplayValueForOption } from "@/utils/helperFunction";
import Link from "next/link";

const isSvg = (url) => typeof url === "string" && url.split("?")[0].toLowerCase().endsWith(".svg");
const getFacilityImage = (elem) => elem?.image || elem?.outdoorfacilities?.image || elem?.outdoor_facility?.image || "";
const getFacilityName = (elem) => elem?.translated_name || elem?.name || elem?.outdoorfacilities?.name || elem?.outdoor_facility?.name || "";

const renderIcon = (imgSrc, altText, keyPrefix) => {
  if (isSvg(imgSrc)) {
    return (
      <ReactSVG
        src={imgSrc}
        beforeInjection={(svg) => {
          svg.setAttribute("style", `height: 100%; width: 100%;`);
          svg.querySelectorAll("path,text,tspan,circle,rect,line,polyline,polygon").forEach((el) => {
            const hasStroke = el.getAttribute("stroke") || svg.getAttribute("stroke");
            const fillAttr = el.getAttribute("fill") || svg.getAttribute("fill");
            if (fillAttr === "none" || (hasStroke && (!fillAttr || fillAttr === "none"))) {
              el.style.stroke = "var(--facilities-icon-color)";
              el.style.fill = "none";
            } else {
              el.style.fill = "var(--facilities-icon-color)";
            }
          });
        }}
        fallback={() => (
          <img src={imgSrc} alt={altText} className="h-6 w-6 object-contain" />
        )}
        className="flex h-7 w-7 items-center justify-center object-cover"
        alt={altText}
      />
    );
  } else if (imgSrc) {
    return (
      <img
        src={imgSrc}
        alt={altText}
        className="h-6 w-6 object-contain"
        onError={(e) => { e.currentTarget.style.display = "none"; }}
      />
    );
  }
  return (
    <span className="text-sm font-semibold text-gray-400">#</span>
  );
};

const FeaturesAmenities = ({ data, themeEnabled, DistanceSymbol }) => {
  const t = useTranslation();

  // Check if parameters exist and have non-empty values
  const hasParameters =
    data?.parameters?.length > 0 &&
    data.parameters.some(
      (elem) => elem.value !== null && elem.value !== "" && elem.value !== "0",
    );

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
        <div className="cardBg newBorder mb-7 flex flex-col rounded-2xl">
          <div className="blackTextColor border-b p-5 text-base font-bold md:text-xl">
            {t("feature&Amenities")}
          </div>
          <div className="p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-8 xl:grid-cols-4">
              {data.parameters.map((elem, index) =>
                elem.value !== "" && elem.value !== "0" ? (
                  <div key={index} className="flex flex-row gap-4">
                    <div className="flex h-10 w-10 min-w-10 items-center justify-center rounded newBorder">
                      {renderIcon(elem?.image, elem?.name || `Feature ${index + 1}`, `param-${index}`)}
                    </div>
                    <div className="blackTextColor flex flex-col overflow-hidden text-sm sm:text-base">
                      <span className="font-semibold">{elem?.translated_name || elem?.name}</span>
                      <span className="truncate font-medium">
                        {elem?.value &&
                          typeof elem?.value === "string" &&
                          elem?.value?.startsWith("https://") ? (
                          <Link
                            href={elem?.value || "#"}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {elem.value}
                          </Link>
                        ) : (
                          <>
                            {getDisplayValueForOption(elem)}
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                ) : null,
              )}
            </div>
          </div>
        </div>
      )}

      {/* Facilities Section */}
      {hasFacilities && (
        <div className="cardBg newBorder mb-7 flex flex-col rounded-2xl">
          <div className="blackTextColor border-b p-5 text-base font-bold md:text-xl">
            {t("OTF")}
          </div>
          <div className="p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-8 xl:grid-cols-4">
              {data.assign_facilities.map((elem, index) => {
                const facImg = getFacilityImage(elem);
                const facName = getFacilityName(elem);
                return elem.distance !== "" && elem.distance !== 0 ? (
                  <div key={index} className="flex flex-row gap-4">
                    <div className="newBorderColor flex h-10 w-10 min-w-10 items-center justify-center rounded border-[0.2px]">
                      {renderIcon(facImg, facName || `Facility ${index + 1}`, `fac-${index}`)}
                    </div>
                    <div className="blackTextColor flex flex-col overflow-hidden text-sm sm:text-base">
                      <span className="font-semibold">{facName}</span>
                      <span className="truncate font-medium">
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
