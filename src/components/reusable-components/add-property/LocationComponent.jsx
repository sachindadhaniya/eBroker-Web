import { useTranslation } from '@/components/context/TranslationContext'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import Map from '@/components/google-maps/GoogleMap'
import CustomLocationAutocomplete from '@/components/location-search/CustomLocationAutocomplete'
import { extractAddressParts } from '@/utils/googlePlaces'
import { HiOutlineMapPin, HiOutlineMap } from 'react-icons/hi2'

const LocationComponent = ({
    selectedLocationAddress,
    setSelectedLocationAddress,
    handleLocationSelect,
    handleCheckRequiredFields,
    isEditing = false,
    isProperty = true,
    listingCountry = "all",
    hideFooter = false
}) => {
    const t = useTranslation();
    const countryId = listingCountry !== "all" ? listingCountry?.id : undefined;
    // Country change only focuses the map on the country's center; the pin shows only once a real place is chosen
    const hasSelectedLocation = Boolean(
        selectedLocationAddress.formattedAddress?.trim() ||
        selectedLocationAddress.city?.trim() ||
        selectedLocationAddress.state?.trim()
    );

    // Handle place selection from CustomLocationAutocomplete
    const handleCustomLocationSelect = (placeData, placeDetails) => {
        try {
            if (!placeData) return;

            const { city, state, country } = extractAddressParts(placeData.address_components);
            const formattedAddress = placeData.formatted_address || placeDetails?.formattedAddress || "";

            const updatedLocationData = {
                city,
                state,
                country,
                formattedAddress,
                latitude: placeData.latitude,
                longitude: placeData.longitude,
                lat: placeData.latitude,
                lng: placeData.longitude,
            };

            setSelectedLocationAddress(prev => ({
                ...prev,
                ...updatedLocationData,
            }));

            if (handleLocationSelect) {
                handleLocationSelect(updatedLocationData);
            }
        } catch (error) {
            console.error("Error processing custom location data:", error);
        }
    };

    // Handle input change for city field
    const handleCityInputChange = (e) => {
        const value = e.target.value;
        setSelectedLocationAddress(prev => ({
            ...prev,
            city: value
        }));
    };

    return (
        <div className="flex flex-col gap-6 w-full">
            {/* Section 1: Address Card */}
            <div className="w-full bg-white rounded-2xl border newBorderColor flex flex-col justify-start items-start relative z-20">
                {/* Header */}
                <div className="w-full p-3 sm:p-4 border-b newBorderColor flex items-center gap-3 sm:gap-4 rounded-t-2xl">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl primaryBgLight12 flex items-center justify-center shrink-0">
                        <HiOutlineMapPin className="w-5 h-5 sm:w-6 sm:h-6 primaryColor" />
                    </div>
                    <div className="flex-1 flex flex-col justify-start items-start gap-0.5">
                        <h3 className="brandColor text-lg sm:text-xl font-bold leading-tight sm:leading-6">
                            {t("address")}
                        </h3>
                        <p className="leadColor text-sm sm:text-base font-medium leading-5 sm:leading-6">
                            {t("addressSectionDesc")}
                        </p>
                    </div>
                </div>

                {/* Content: Form Fields */}
                <div className="w-full p-3 sm:p-4 md:p-6 flex flex-col gap-4 sm:gap-6 items-start">
                    {/* Row 1: City, State, Country */}
                    <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-start">
                        {/* City */}
                        <div className="flex flex-col gap-2 w-full">
                            <div className="flex items-center gap-1 mb-1">
                                <Label htmlFor="city" className="brandColor text-sm sm:text-base font-medium block">
                                    {t("city")}
                                </Label>
                                <span className="redColor font-medium">*</span>
                            </div>
                            <div className="relative w-full">
                                <CustomLocationAutocomplete
                                    value={selectedLocationAddress.city || ''}
                                    onChange={handleCityInputChange}
                                    onPlaceSelect={handleCustomLocationSelect}
                                    placeholder={t("searchCity")}
                                    className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors pr-10"
                                    debounceMs={1000}
                                    maxResults={10}
                                    isPropertyOrProjectOperation={true}
                                    country_id={countryId}
                                    inputProps={{ autoComplete: "off" }}
                                />
                            </div>
                        </div>

                        {/* State */}
                        <div className="flex flex-col gap-2 w-full">
                            <div className="flex items-center gap-1 mb-1">
                                <Label htmlFor="state" className="brandColor text-sm sm:text-base font-medium block">
                                    {t("state")}
                                </Label>
                                <span className="redColor font-medium">*</span>
                            </div>
                            <Input
                                type="text"
                                id="state"
                                value={selectedLocationAddress.state || ''}
                                onChange={(e) => setSelectedLocationAddress(prev => ({ ...prev, state: e.target.value }))}
                                placeholder={t("enterState")}
                                autoComplete="off"
                                className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors"
                            />
                        </div>

                        {/* Country */}
                        <div className="flex flex-col gap-2 w-full">
                            <div className="flex items-center gap-1 mb-1">
                                <Label htmlFor="country" className="brandColor text-sm sm:text-base font-medium block">
                                    {t("country")}
                                </Label>
                                <span className="redColor font-medium">*</span>
                            </div>
                            <Input
                                type="text"
                                id="country"
                                value={selectedLocationAddress.country || ''}
                                onChange={(e) => setSelectedLocationAddress(prev => ({ ...prev, country: e.target.value }))}
                                placeholder={t("enterCountry")}
                                autoComplete="off"
                                className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors"
                            />
                        </div>
                    </div>

                    {/* Row 2: Full Address */}
                    <div className="flex flex-col gap-2 w-full">
                        <div className="flex items-center gap-1 mb-1">
                            <Label htmlFor="address" className="brandColor text-sm sm:text-base font-medium block">
                                {t("fullAddress")}
                            </Label>
                            <span className="redColor font-medium">*</span>
                        </div>
                        <Textarea
                            id="address"
                            value={selectedLocationAddress.formattedAddress || ''}
                            onChange={(e) => setSelectedLocationAddress(prev => ({ ...prev, formattedAddress: e.target.value }))}
                            placeholder={t("enterFullAddress")}
                            className="w-full min-h-[100px] p-4 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors resize-y"
                        />
                    </div>
                </div>
            </div>

            {/* Section 2: Map location Card */}
            <div className="w-full bg-white rounded-2xl border newBorderColor flex flex-col justify-start items-start overflow-hidden">
                {/* Header */}
                <div className="w-full p-3 sm:p-4 border-b newBorderColor flex items-center gap-3 sm:gap-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl primaryBgLight12 flex items-center justify-center shrink-0">
                        <HiOutlineMap className="w-5 h-5 sm:w-6 sm:h-6 primaryColor" />
                    </div>
                    <div className="flex-1 flex flex-col justify-start items-start gap-0.5">
                        <h3 className="brandColor text-lg sm:text-xl font-bold leading-tight sm:leading-6">
                            {t("mapLocation")}
                        </h3>
                        <p className="leadColor text-sm sm:text-base font-medium leading-5 sm:leading-6">
                            {t("mapLocationDesc")}
                        </p>
                    </div>
                </div>

                {/* Content: Map */}
                <div className="w-full p-3 sm:p-4 md:p-6">
                    <div className="w-full h-[350px] rounded-lg overflow-hidden border newBorderColor">
                        <Map
                            latitude={selectedLocationAddress.latitude}
                            longitude={selectedLocationAddress.longitude}
                            showLabel={false}
                            showRadius={false}
                            showMarker={hasSelectedLocation}
                            onSelectLocation={handleLocationSelect}
                            country_id={countryId}
                        />
                    </div>
                </div>
            </div>

            {/* Next Button */}
            {!hideFooter && (
                <div className="flex justify-end mt-4">
                    <Button
                        onClick={() => handleCheckRequiredFields("location", isProperty ? "propertyDetails" : "projectDetails")}
                        className="px-10 py-5"
                    >
                        {isEditing ? t("save") : t("next")}
                    </Button>
                </div>
            )}
        </div>
    );
};

export default LocationComponent