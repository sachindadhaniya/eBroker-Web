import {
    getCategoriesApi,
    getFacilitiesApi,
    submitUserInterestsApi,
    getUserIntrestedDataApi,
    deleteUserIntrestedDataApi,
} from "@/api/apiRoutes";
import { useEffect, useState } from "react";
import { FaCircleCheck } from "react-icons/fa6";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import toast from "react-hot-toast";
import { useTranslation } from "../context/TranslationContext";
import { useSelector } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { Slider } from "@/components/ui/slider";
import { extractAddressParts } from "@/utils/googlePlaces";
import { Input } from "../ui/input";
import { useSSRSafeIsRTL } from "@/hooks/useSSRSafeIsRTL";

const UserPersonalizedFeeds = () => {
    const t = useTranslation();
    const isRtl = useSSRSafeIsRTL();

    const systemSettings = useSelector((state) => state?.WebSetting?.data);
    const language = useSelector((state) => state.LanguageSettings?.active_language);
    const countries = useSelector((state) => state.CountrySettings?.countries) || [];
    const currency = systemSettings?.currency_symbol || "";
    const defaultMaxPrice = Number(systemSettings?.max_price) || 0;
    const defaultMinPrice = Number(systemSettings?.min_price) || 0;

    const [selectedInterests, setSelectedInterests] = useState([]);
    const [selectedPlaces, setSelectedPlaces] = useState([]);
    const [selectedCountries, setSelectedCountries] = useState([]);
    const [priceRange, setPriceRange] = useState([defaultMinPrice, defaultMaxPrice]);
    const [minPrice, setMinPrice] = useState(defaultMinPrice);
    const [maxPrice, setMaxPrice] = useState(defaultMaxPrice);
    const [listingType, setListingType] = useState("all");

    const [loadCategories, setLoadCategories] = useState(true);
    const [categories, setCategories] = useState([]);

    const [loadFacilities, setLoadFacilities] = useState(true);
    const [facilities, setFacilities] = useState([]);

    const [loading, setLoading] = useState(false);

    const userInterestsQuery = useQuery({
        queryKey: ["userPersonalizedInterests", language],
        queryFn: async () => {
            const response = await getUserIntrestedDataApi();
            return response || {};
        },
        staleTime: 0,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: true,
    });

    const categoriesQuery = useQuery({
        queryKey: ["userPersonalizedCategories", language],
        queryFn: async () => {
            const response = await getCategoriesApi({
                limit: 100,
                offset: 0,
                passHasProperty: false,
            });

            return response || {};
        },
        staleTime: 10 * 60 * 1000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: false,
    });

    const facilitiesQuery = useQuery({
        queryKey: ["userPersonalizedFacilities", language],
        queryFn: async () => {
            const response = await getFacilitiesApi();
            return response || {};
        },
        staleTime: 10 * 60 * 1000,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
        refetchOnMount: false,
    });

    useEffect(() => {
        const userData = userInterestsQuery.data?.data;

        if (!userData) return;

        if (userData.category_ids?.length > 0) {
            setSelectedInterests(userData.category_ids.map((id) => Number(id)));
        } else {
            setSelectedInterests([]);
        }

        if (userData.outdoor_facilitiy_ids?.length > 0) {
            setSelectedPlaces(userData.outdoor_facilitiy_ids.map((id) => Number(id)));
        } else {
            setSelectedPlaces([]);
        }

        if (userData.country_ids?.length > 0) {
            setSelectedCountries(userData.country_ids.map((id) => Number(id)));
        } else {
            setSelectedCountries([]);
        }

        if (userData.price_range?.length >= 2) {
            const minValue = Number(userData.price_range[0]) || 0;
            const maxValue = Number(userData.price_range[1]) || 0;

            setMinPrice(minValue);
            setMaxPrice(maxValue);
            setPriceRange([minValue, maxValue]);
        } else {
            setMinPrice(defaultMinPrice);
            setMaxPrice(defaultMaxPrice);
            setPriceRange([defaultMinPrice, defaultMaxPrice]);
        }

        if (userData.property_type !== undefined) {
            let listingTypeValue = "all";
            if (userData.property_type[0] === "0") {
                listingTypeValue = "sell";
            } else if (userData.property_type[0] === "1") {
                listingTypeValue = "rent";
            }
            setListingType(listingTypeValue);
        } else {
            setListingType("all");
        }
    }, [userInterestsQuery.data, defaultMaxPrice, defaultMinPrice]);

    useEffect(() => {
        setCategories(categoriesQuery.data?.data || []);
        setLoadCategories(categoriesQuery.isLoading);
    }, [categoriesQuery.data, categoriesQuery.isLoading]);

    useEffect(() => {
        setFacilities(facilitiesQuery.data?.data || []);
        setLoadFacilities(facilitiesQuery.isLoading);
    }, [facilitiesQuery.data, facilitiesQuery.isLoading]);

    const toggleInterest = (id) => {
        setSelectedInterests((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
        );
    };

    const togglePlace = (id) => {
        setSelectedPlaces((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
        );
    };

    const toggleCountry = (id) => {
        setSelectedCountries((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
        );
    };

    const handleMinPriceChange = (event) => {
        const value = event.target.value;

        if (value === "" || /^\d+$/.test(value)) {
            const numValue = value === "" ? 0 : parseInt(value, 10);
            setMinPrice(numValue);
            setPriceRange([numValue, priceRange[1]]);
        }
    };

    const handleMaxPriceChange = (event) => {
        const value = event.target.value;

        if (value === "" || /^\d+$/.test(value)) {
            const numValue = value === "" ? 0 : parseInt(value, 10);
            setMaxPrice(numValue);
            setPriceRange([priceRange[0], numValue]);
        }
    };

    const handleRangeChange = (values) => {
        const [min, max] = values;
        setPriceRange([min, max]);
        setMinPrice(min);
        setMaxPrice(max);
    };

    const handleSubmit = async () => {
        if (minPrice > maxPrice) {
            toast.error(t("minPriceGreaterThanMaxPrice"));
            return;
        }

        setLoading(true);

        try {
            const propertyTypeValue =
                listingType === "sell" ? "0" : listingType === "rent" ? "1" : "";

            const formData = {
                category_ids: selectedInterests.join(","),
                outdoor_facilitiy_ids: selectedPlaces.join(","),
                price_range: `${minPrice},${maxPrice}`,
                property_type: propertyTypeValue,
                country_ids: selectedCountries.join(","),
            };

            const response = await submitUserInterestsApi(formData);

            if (response.error === false) {
                toast.success(t(response?.message));
            } else {
                toast.error(t(response?.message));
            }
        } catch (error) {
            console.error("Error submitting interests:", error);
            toast.error(t(error?.message));
        } finally {
            setLoading(false);
        }
    };

    const handleReset = async () => {
        setLoading(true);

        try {
            const response = await deleteUserIntrestedDataApi();

            if (response.error === false) {
                setSelectedInterests([]);
                setSelectedPlaces([]);
                setSelectedCountries([]);
                setPriceRange([defaultMinPrice, defaultMaxPrice]);
                setMinPrice(defaultMinPrice);
                setMaxPrice(defaultMaxPrice);
                setListingType("all");

                toast.success(t(response?.message));

                userInterestsQuery.refetch();
            } else {
                toast.error(t(response?.message));
            }
        } catch (error) {
            console.error("Error resetting interests:", error);
            toast.error(t("interestsResetError"));
        } finally {
            setLoading(false);
        }
    };

    const listingTypeOptions = [
        { value: "all", label: t("all") },
        { value: "sell", label: t("sell") },
        { value: "rent", label: t("rent") },
    ];

    const sectionTitleClass = "text-lg font-semibold text-foreground sm:text-xl";
    const pillBaseClass =
        "inline-flex items-center rounded-full border px-4 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
    const fieldClass =
        "h-11 w-full rounded-xl border border-input bg-background px-4 text-sm text-foreground shadow-none transition-all duration-200 placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:h-12";

    return (
        <div className="w-full">
            <div className="overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-card">
                <div className="border-b border-border px-4 py-4 sm:px-6">
                    <h2 className="text-base font-semibold text-foreground md:text-xl">
                        {t("personalizeFeed")}
                    </h2>
                </div>

                <div className="space-y-8 px-4 py-6 sm:px-6 sm:py-7">
                    <section className="space-y-4">
                        <h3 className={sectionTitleClass}>{t("chooseYourInterest")}</h3>
                        <div className="flex flex-wrap gap-3">
                            {loadCategories
                                ? Array.from({ length: 8 }).map((_, index) => (
                                    <Skeleton
                                        key={index}
                                        className="h-10 w-20 rounded-full sm:w-24"
                                    />
                                ))
                                : categories?.length > 0
                                    ? categories.map((category) => {
                                        const isSelected = selectedInterests.includes(category.id);

                                        return (
                                            <button
                                                key={category.id}
                                                type="button"
                                                aria-pressed={isSelected}
                                                className={`${pillBaseClass} ${isSelected
                                                    ? "primaryBg primaryBorderColor text-white"
                                                    : "border-border bg-muted/60 text-foreground hover:bg-muted"
                                                    }`}
                                                onClick={() => toggleInterest(category.id)}
                                            >
                                                {isSelected && (
                                                    <FaCircleCheck size={16} className="me-2" />
                                                )}
                                                <span>{category.translated_name || category.category}</span>
                                            </button>
                                        );
                                    })
                                    : (
                                        <p className="text-sm text-muted-foreground">{t("noCategoriesFound")}</p>
                                    )}
                        </div>
                    </section>

                    <section className="space-y-4">
                        <h3 className={sectionTitleClass}>{t("chooseYourCountries")}</h3>
                        <div className="flex flex-wrap gap-3">
                            {countries?.length > 0 ? (
                                countries.map((country) => {
                                    const isSelected = selectedCountries.includes(country.id);

                                    return (
                                        <button
                                            key={country.id}
                                            type="button"
                                            aria-pressed={isSelected}
                                            className={`${pillBaseClass} ${isSelected
                                                ? "primaryBg primaryBorderColor text-white"
                                                : "border-border bg-muted/60 text-foreground hover:bg-muted"
                                                }`}
                                            onClick={() => toggleCountry(country.id)}
                                        >
                                            {isSelected && (
                                                <FaCircleCheck size={16} className="me-2" />
                                            )}
                                            <span>{country.name}</span>
                                        </button>
                                    );
                                })
                            ) : (
                                <p className="text-sm text-muted-foreground">{t("noCountriesFound")}</p>
                            )}
                        </div>
                    </section>

                    <section className="space-y-4">
                        <div className="space-y-1">
                            <h3 className={sectionTitleClass}>{t("chooseNearbyPlaces")}</h3>
                            <p className="text-sm leading-6 text-muted-foreground">
                                {t("getRecommendationForPropertiesThatAreCloseToTheseLocations")}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            {loadFacilities
                                ? Array.from({ length: 8 }).map((_, index) => (
                                    <Skeleton
                                        key={index}
                                        className="h-10 w-20 rounded-full sm:w-24"
                                    />
                                ))
                                : facilities?.length > 0
                                    ? facilities.map((place) => {
                                        const isSelected = selectedPlaces.includes(place.id);

                                        return (
                                            <button
                                                key={place.id}
                                                type="button"
                                                aria-pressed={isSelected}
                                                className={`${pillBaseClass} ${isSelected
                                                    ? "primaryBg primaryBorderColor text-white"
                                                    : "border-border bg-muted/60 text-foreground hover:bg-muted"
                                                    }`}
                                                onClick={() => togglePlace(place.id)}
                                            >
                                                {isSelected && (
                                                    <FaCircleCheck size={16} className="me-2" />
                                                )}
                                                <span>{place.translated_name || place.name}</span>
                                            </button>
                                        );
                                    })
                                    : (
                                        <p className="text-sm text-muted-foreground">{t("noFacilitiesFound")}</p>
                                    )}
                        </div>
                    </section>

                    <section className="space-y-4">
                        <h3 className={sectionTitleClass}>
                            {t("chooseYourPreferredPropertyType")}
                        </h3>
                        <div className="max-w-md space-y-2">
                            <label className="block text-sm font-medium text-foreground">
                                {t("listingType")}
                            </label>
                            <Select
                                value={listingType}
                                onValueChange={setListingType}
                                dir={isRtl ? "rtl" : "ltr"}
                            >
                                <SelectTrigger className={fieldClass}>
                                    <SelectValue placeholder={t("listingType")} />
                                </SelectTrigger>
                                <SelectContent>
                                    {listingTypeOptions.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </section>

                    <section className="space-y-4">
                        <h3 className={sectionTitleClass}>{t("chooseTheBudgetForTheProperty")}</h3>
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-foreground">
                                    {t("minPrice")}
                                </label>
                                <Input
                                    type="text"
                                    placeholder={`${currency} ${defaultMinPrice}`}
                                    className={fieldClass}
                                    value={minPrice}
                                    onChange={handleMinPriceChange}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="block text-sm font-medium text-foreground">
                                    {t("maxPrice")}
                                </label>
                                <Input
                                    type="text"
                                    placeholder={`${currency} ${defaultMaxPrice}`}
                                    className={fieldClass}
                                    value={maxPrice}
                                    onChange={handleMaxPriceChange}
                                />
                            </div>
                        </div>

                        <div className="space-y-3 pt-1">
                            <div className="text-sm font-semibold text-foreground">
                                {t("priceRange")} {currency} {priceRange[0]} {t("to")} {currency} {priceRange[1]}
                            </div>
                            <div className="py-1">
                                <Slider
                                    isTwoThumb={true}
                                    defaultValue={[priceRange[0], priceRange[1]]}
                                    value={[priceRange[0], priceRange[1]]}
                                    max={defaultMaxPrice}
                                    min={0}
                                    step={1000}
                                    onValueChange={handleRangeChange}
                                    className="my-4"
                                />
                            </div>
                        </div>
                    </section>
                </div>

                <div className="flex flex-col gap-3 border-t border-border px-4 py-4 sm:flex-row sm:justify-end sm:px-6">
                    <button
                        type="button"
                        className="rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                        onClick={handleReset}
                        disabled={loading}
                    >
                        {loading ? t("processing") : t("clear")}
                    </button>
                    <button
                        type="button"
                        className="primaryBg rounded-xl px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading ? t("processing") : t("submit")}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UserPersonalizedFeeds;
