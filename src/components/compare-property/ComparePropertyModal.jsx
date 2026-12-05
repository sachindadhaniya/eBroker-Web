import { useState } from "react";
import { useRouter } from "next/router";
import { FaArrowRightArrowLeft } from "react-icons/fa6";
import { SlLocationPin } from "react-icons/sl";

// Shadcn UI Components
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Helper functions and APIs
import { useFormatPriceAbbreviated, getDisplayValueForOption } from "@/utils/helperFunction";
import { getListingCurrencyCode, getListingCurrencySymbol } from "@/utils/listingCurrencyHelpers";
import { useFormatPrice } from "@/hooks/useFormatPrice";
import { getAllSimilarPropertiesApi } from "@/api/apiRoutes";
import { PackageTypes } from "@/utils/checkPackages/packageTypes";
import { checkPackageAvailable } from "@/utils/checkPackages/checkPackage";
import toast from "react-hot-toast";
import { useTranslation } from "../context/TranslationContext";
import premiumIcon from "../../assets/premium.svg";
import { useSelector } from "react-redux";
import ImageWithPlaceholder from "../image-with-placeholder/ImageWithPlaceholder";
import { BiSearchAlt } from "react-icons/bi";
import { AiOutlineClose } from "react-icons/ai";

const ComparePropertyModal = ({
  show,
  handleClose,
  similarProperties,
  currentPropertyId,
}) => {
  const router = useRouter();
  const t = useTranslation();
  const formatPriceAbbreviated = useFormatPriceAbbreviated();
  const { lang } = router?.query;
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  // The query searchResults actually belong to. searchResults alone can't be trusted: it's only replaced by the next successful search, so editing or clearing the input left the previous search's matches on screen.
  const [searchedQuery, setSearchedQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const webSettings = useSelector((state) => state.WebSetting?.data);
  const themeEnabled = webSettings?.svg_clr === "1";
  const { formatPrice } = useFormatPrice();

  // Handle search input changes
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
  };

  // Handle search button click
  const handleSearchClick = () => {
    if (searchQuery.length > 2) {
      setIsLoading(true);
      performSearch(searchQuery);
    } else {
      setSearchResults([]);
      setSearchedQuery("");
    }
  };

  // Perform the search
  const performSearch = async (query) => {
    try {
      const res = await getAllSimilarPropertiesApi({
        search: query,
        property_id: currentPropertyId,
        limit: 10,
        offset: 0,
      });
      if (!res?.error && res?.data?.length > 0) {
        setSearchResults(res.data);
      } else {
        setSearchResults([]);
      }
    } catch (error) {
      console.error("Error performing search:", error);
      toast.error(t("searchError"));
      setSearchResults([]);
    } finally {
      setSearchedQuery(query);
      setIsLoading(false);
    }
  };

  // Handle key press in search input
  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearchClick();
    }
  };

  // Only show search results while the input still matches the query that produced them — editing or clearing the field falls straight back to the initial similar-properties list.
  const isShowingSearchResults = searchedQuery !== "" && searchQuery === searchedQuery;
  const propertiesToShow = isShowingSearchResults ? searchResults : similarProperties;

  const handleCompare = (property) => {
    const isPremiumProperty = property?.is_premium;
    if (isPremiumProperty) {
      checkPackageAvailable(PackageTypes.PREMIUM_PROPERTIES).then(
        (isAvailable) => {
          if (isAvailable) {
            handleClose?.();
            router.push(
              `/compare-properties/${currentPropertyId}-vs-${property.id}?lang=${lang}`,
            );
          } else {
            toast.error(t("premiumPropertyCompare"));
          }
        },
      );
    } else {
      handleClose?.();
      router.push(
        `/compare-properties/${currentPropertyId}-vs-${property.id}?lang=${lang}`,
      );
    }
  };
  return (
    <Dialog open={show} onOpenChange={handleClose}>
      <DialogContent className="bg-card border border-border rounded-2xl shadow-soft-lg max-h-[90vh] max-w-3xl p-0 [&>button]:hidden overflow-hidden">
        <DialogHeader className="border-border mb-3 border-b p-5 sm:p-6 pb-4">
          <DialogTitle className="text-foreground flex items-center justify-between text-xl font-bold">
            {t("selectPropertyToCompare")}
            <button
              type="button"
              onClick={handleClose}
              className="bg-muted text-foreground hover:bg-accent inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={t("close")}
            >
              <AiOutlineClose aria-hidden="true" />
            </button>
          </DialogTitle>
          <DialogDescription className="sr-only">
            compare property modal
          </DialogDescription>
        </DialogHeader>

        <div className="px-5 sm:px-6">
          {/* Search Container */}
          <div className="relative mb-5">
            <div className="border border-input bg-background relative flex items-center overflow-hidden rounded-xl focus-within:ring-2 focus-within:ring-ring focus-within:border-primary transition-all">
              <input
                type="text"
                placeholder={t("searchProperties")}
                value={searchQuery}
                onChange={handleSearchChange}
                onKeyPress={handleKeyPress}
                className="text-foreground placeholder:text-muted-foreground w-full border-none bg-transparent px-4 py-2.5 text-sm outline-none"
              />
              <button
                onClick={handleSearchClick}
                disabled={!searchQuery}
                className={`m-1.5 flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${searchQuery
                  ? "primaryBg text-white hover:opacity-90 shadow-soft-xs"
                  : "cursor-not-allowed bg-muted text-muted-foreground"
                  }`}
              >
                <BiSearchAlt />
                {t("search")}
              </button>
            </div>
          </div>
        </div>

        {/* Properties List */}
        <div className="px-5 sm:px-6 pb-6">
          <div className="max-h-96 space-y-3 overflow-y-auto pe-1">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="text-muted-foreground text-center">{t("loading")}</div>
              </div>
            ) : (
              propertiesToShow?.map((property) => (
                <div
                  key={property.id}
                  className="border border-border bg-background hover:bg-accent/40 flex flex-col items-center justify-between rounded-2xl transition-all p-4 duration-200 sm:flex-row"
                >
                  <div className="flex w-full flex-col items-center gap-4 sm:flex-row sm:gap-0">
                    {/* Property Image */}
                    <div className="relative sm:me-4 h-[116px] w-full sm:w-28 sm:h-28 shrink-0 overflow-hidden rounded-xl">
                      <ImageWithPlaceholder
                        src={property.title_image}
                        alt={property.translated_title || property.title}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />{" "}
                      {property.is_premium && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="absolute end-2 top-2">
                                <ImageWithPlaceholder
                                  src={premiumIcon}
                                  alt="premium"
                                  className={`h-6 w-6`}
                                />
                              </div>
                            </TooltipTrigger>
                            <TooltipContent side="top">
                              <p>{t("premiumProperty")}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                    </div>
                    {/* Property Details */}
                    <div className="flex flex-col items-start w-full px-1">
                      <h5 className="text-foreground mb-1 text-base font-semibold line-clamp-1">
                        {property.translated_title || property.title}
                      </h5>
                      <div className="text-muted-foreground mb-2 flex items-center text-sm">
                        <SlLocationPin
                          size={14}
                          className="me-1.5 flex-shrink-0"
                        />
                        <span className="line-clamp-1">
                          {`${property?.city ? property?.city + ", " : ""}${property?.state ? property?.state + ", " : ""
                            }${property?.country || ""}`}
                        </span>
                      </div>
                      {/* Property Specs */}
                      {property?.parameters?.length > 0 && (
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          {property.parameters
                            .slice(0, 3)
                            .map((elem, index) => (
                              <div
                                key={index}
                                className="flex h-full items-center justify-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium bg-muted text-muted-foreground"
                              >
                                <span className="text-foreground font-semibold">{getDisplayValueForOption(elem)}</span>
                                <span>{elem?.translated_name || elem?.name}</span>
                              </div>
                            ))}
                        </div>
                      )}
                      <p className="text-foreground text-base font-bold">
                        {formatPrice(property.price, getListingCurrencyCode(property), getListingCurrencySymbol(property))}
                      </p>
                    </div>
                  </div>

                  {/* Compare Button */}
                  <button
                    onClick={() => handleCompare(property)}
                    className="primaryBg mt-4 sm:mt-0 sm:ms-4 flex flex-shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white shadow-soft-xs transition-all duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <FaArrowRightArrowLeft size={14} />
                    <span>{t("compare")}</span>
                  </button>
                </div>
              ))
            )}

            {!isLoading && !propertiesToShow?.length && (
              <div className="text-muted-foreground py-8 text-center">
                {isShowingSearchResults ? t("noPropertiesFound") : t("noSimilarProperties")}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ComparePropertyModal;
