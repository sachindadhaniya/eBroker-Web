// PropertyAddress.js
import MapImage from "@/assets/map.png";
import Map from "../google-maps/GoogleMap";
// import { t } from '@/utils/translation'
import { useTranslation } from "../context/TranslationContext";

const PropertyAddress = ({
  details,
  isPremiumProperty,
  isPremiumUser,
  showMap,
  handleShowMap,
  latitude,
  longitude,
  handleOpenGoogleMap,
  isProject = false,
  showExactLocation = false,
}) => {
  const t = useTranslation();

  return (
    <div className="bg-card border border-border shadow-card mb-7 flex flex-col rounded-2xl overflow-hidden">
      <div className="text-foreground flex flex-col sm:flex-row items-center justify-between border-b border-border p-5 gap-4 md:gap-0">
        <div className="text-base place-self-start font-bold md:text-xl">
          {isProject ? t("project") : t("property")} {t("address")}
        </div>
      </div>
      {!isPremiumProperty || isPremiumUser ? (
        <div className="grid grid-cols-1 gap-4 p-5 md:grid-cols-2 md:gap-6">
          {details.map(
            (item, index) =>
              item.value && (
                <div key={index} className="grid grid-cols-2 gap-3 max-w-xs md:max-w-md">
                  <p className="text-muted-foreground text-sm font-semibold">
                    {item.label}
                  </p>
                  <p className="text-foreground text-sm font-medium truncate">{item.value}</p>
                </div>
              ),
          )}
        </div>
      ) : null}
      <div className="relative p-5 pt-2">
        {/* Exact location shows the pin alone; otherwise only the approximate radius, never both. */}
        {showMap ? (
          <Map
            latitude={latitude}
            longitude={longitude}
            isDraggable={false}
            showOnlyRadius={!showExactLocation}
            showRadius={!showExactLocation}
          />
        ) : (
          <div className="relative overflow-hidden rounded-xl border border-border">
            <div
              className="flex min-h-[360px] w-full items-center justify-center rounded-xl blur-[5px]"
              style={{
                backgroundImage: `url(${MapImage?.src})`,
              }}
            ></div>
            <button
              className="brandBg text-white absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-xl px-5 py-2.5 text-sm font-semibold shadow-soft-md transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={handleShowMap}
            >
              {t("viewMap")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertyAddress;
