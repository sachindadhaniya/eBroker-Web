import { FiArrowUpRight } from "react-icons/fi";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import CustomLink from "../context/CustomLink";
import { useTranslation } from "../context/TranslationContext";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";

const PropertyCityCard = ({ property }) => {
  const t = useTranslation();
  const isRtl = useSSRSafeIsRTL(); // Assuming isRTL is imported from utils/helperFunction
  return (
    <CustomLink
      href={`/properties/city/${property?.City}`}
      title={property?.City}
      className="w-full h-full max-h-[380px] sm:max-h-full"
    >
      <article
        className="cardBg group h-full max-w-sm cursor-pointer items-center overflow-hidden rounded-2xl transition-all duration-700"
        aria-label={`Property listings for ${property?.City}`}
      >
        <figure className="relative h-full w-full">
          {/* Optimized Image */}
          <ImageWithPlaceholder
            src={property?.image}
            alt={property?.City}
            loading="lazy"
            className="h-[350px] aspect-[273/350] md:aspect-[318/487] md:h-[487px] w-full rounded-t-md object-cover"
          />

          {/* Gradient Overlay */}
          <div
            className="z-3 absolute bottom-0 left-0 h-[10%] w-full bg-gradient-to-t from-black/50 to-transparent transition-all duration-700 group-hover:h-[60%]"
            aria-hidden="true"
          ></div>

          {/* Card Content */}
          <section className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/80 dark:border-slate-800 absolute bottom-3 left-0 right-0 mx-auto flex w-[94%] justify-between items-center rounded-xl p-3.5 shadow-lg">
            <header className="min-w-0">
              <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 truncate">{property?.City}</h2>
              <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-medium">
                {property?.Count} {t("propertiesAvailable")}
              </p>
            </header>
            <button
              className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 group-hover:primaryBg group-hover:border-transparent group-hover:text-white rounded-xl p-2.5 transition-all duration-300 ease-out shrink-0"
              aria-label={`View properties in ${property?.City}`}
            >
              <FiArrowUpRight className={`flex-shrink-0 ${isRtl ? "-rotate-90" : ""}`} size={20} />
            </button>
          </section>
        </figure>
      </article>
    </CustomLink>
  );
};

export default PropertyCityCard;
