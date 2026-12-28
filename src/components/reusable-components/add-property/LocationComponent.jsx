import { useState, useEffect } from 'react'
import { useTranslation } from '@/components/context/TranslationContext'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import Map from '@/components/google-maps/GoogleMap'
import CustomLocationAutocomplete from '@/components/location-search/CustomLocationAutocomplete'
import { extractAddressParts } from '@/utils/googlePlaces'
import { checkProjectDuplicateApi, suggestSocietyApi } from '@/api/apiRoutes'
import { HiOutlineMapPin, HiOutlineMap, HiOutlineCheckCircle, HiOutlinePlusCircle } from 'react-icons/hi2'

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

    const hasSelectedLocation = Boolean(
        selectedLocationAddress.formattedAddress?.trim() ||
        selectedLocationAddress.city?.trim() ||
        selectedLocationAddress.state?.trim() ||
        selectedLocationAddress.latitude
    );

    // Duplicate detection and society suggestion state (§ 5A & § 5B)
    const [duplicateCandidates, setDuplicateCandidates] = useState([]);
    const [isCheckingDuplicate, setIsCheckingDuplicate] = useState(false);
    const [showSuggestModal, setShowSuggestModal] = useState(false);
    const [suggestForm, setSuggestForm] = useState({ name: "", address: "", type: "society" });
    const [isSubmittingSuggestion, setIsSubmittingSuggestion] = useState(false);
    const [suggestSuccessMsg, setSuggestSuccessMsg] = useState("");

    // Debounced pre-flight duplicate check when user enters society name
    useEffect(() => {
        const query = selectedLocationAddress.society?.trim();
        if (!query || query.length < 3) {
            setDuplicateCandidates([]);
            return;
        }

        const timer = setTimeout(async () => {
            try {
                setIsCheckingDuplicate(true);
                const res = await checkProjectDuplicateApi({
                    name: query,
                    latitude: selectedLocationAddress.latitude,
                    longitude: selectedLocationAddress.longitude,
                });
                if (res && res.data && res.data.candidates && res.data.candidates.length > 0) {
                    setDuplicateCandidates(res.data.candidates);
                } else {
                    setDuplicateCandidates([]);
                }
            } catch (err) {
                console.error("Duplicate check error:", err);
            } finally {
                setIsCheckingDuplicate(false);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [selectedLocationAddress.society, selectedLocationAddress.latitude, selectedLocationAddress.longitude]);

    const handleSelectExistingCandidate = (candidate) => {
        setSelectedLocationAddress(prev => ({
            ...prev,
            society: candidate.name,
            location_society_id: candidate.type === 'society' ? candidate.id : prev.location_society_id,
            project_id: candidate.type === 'project' ? candidate.id : prev.project_id,
            project_suggestion_id: null,
        }));
        setDuplicateCandidates([]);
    };

    const handleSuggestSubmit = async (e) => {
        e.preventDefault();
        if (!suggestForm.name.trim()) return;

        try {
            setIsSubmittingSuggestion(true);
            const res = await suggestSocietyApi({
                name: suggestForm.name,
                type: suggestForm.type || "society",
                address: suggestForm.address || selectedLocationAddress.formattedAddress,
                pincode: selectedLocationAddress.pincode,
                latitude: selectedLocationAddress.latitude,
                longitude: selectedLocationAddress.longitude,
            });

            if (res && !res.error && res.data) {
                setSelectedLocationAddress(prev => ({
                    ...prev,
                    society: res.data.name,
                    project_suggestion_id: res.data.suggestion_id,
                }));
                setSuggestSuccessMsg(`Linked Pending Society: "${res.data.name}"`);
                setShowSuggestModal(false);
                setSuggestForm({ name: "", address: "", type: "society" });
            }
        } catch (err) {
            console.error("Error submitting suggestion:", err);
        } finally {
            setIsSubmittingSuggestion(false);
        }
    };

    // Handle place selection from CustomLocationAutocomplete
    const handleCustomLocationSelect = (placeData, placeDetails) => {
        try {
            if (!placeData) return;

            const addressParts = extractAddressParts(placeData.address_components);
            const city = addressParts.city || placeData.city || "";
            const state = addressParts.state || placeData.state || "";
            const country = addressParts.country || placeData.country || "";
            const area = addressParts.area || placeData.area || placeDetails?.area || "";
            const society = addressParts.society || placeData.society || placeDetails?.society || "";
            const pincode = addressParts.pincode || placeData.pincode || placeDetails?.pincode || "";
            const landmark = addressParts.landmark || placeData.landmark || placeDetails?.landmark || "";
            const formattedAddress = placeData.formatted_address || placeDetails?.formattedAddress || "";

            const updatedLocationData = {
                city,
                state,
                country,
                area,
                society,
                pincode,
                landmark,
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
            <div className="w-full bg-card text-card-foreground rounded-2xl border newBorderColor shadow-card flex flex-col justify-start items-start relative z-20">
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
                    {/* Row 1: Country, State, City/Village */}
                    <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-start">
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

                        {/* City / Village */}
                        <div className="flex flex-col gap-2 w-full">
                            <div className="flex items-center gap-1 mb-1">
                                <Label htmlFor="city" className="brandColor text-sm sm:text-base font-medium block">
                                    {t("cityVillage") && t("cityVillage") !== "cityVillage" ? t("cityVillage") : "City/Village"}
                                </Label>
                                <span className="redColor font-medium">*</span>
                            </div>
                            <div className="relative w-full">
                                <CustomLocationAutocomplete
                                    value={selectedLocationAddress.city || ''}
                                    onChange={handleCityInputChange}
                                    onPlaceSelect={handleCustomLocationSelect}
                                    placeholder={t("searchCity") && t("searchCity") !== "searchCity" ? t("searchCity") : "Search City/Village"}
                                    className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-xl text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors pe-10"
                                    debounceMs={1000}
                                    maxResults={10}
                                    isPropertyOrProjectOperation={true}
                                    country_id={countryId}
                                    inputProps={{ autoComplete: "off" }}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Row 2: Area/Locality, Society/Apartment Name, Pin/Zip Code */}
                    <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-start">
                        {/* Area / Locality */}
                        <div className="flex flex-col gap-2 w-full">
                            <div className="flex items-center gap-1 mb-1">
                                <Label htmlFor="area" className="brandColor text-sm sm:text-base font-medium block">
                                    {t("areaLocality") && t("areaLocality") !== "areaLocality" ? t("areaLocality") : "Area/Locality"}
                                </Label>
                            </div>
                            <Input
                                type="text"
                                id="area"
                                value={selectedLocationAddress.area || ''}
                                onChange={(e) => setSelectedLocationAddress(prev => ({ ...prev, area: e.target.value }))}
                                placeholder={t("enterAreaLocality") && t("enterAreaLocality") !== "enterAreaLocality" ? t("enterAreaLocality") : "e.g. Area/Locality, Sector, Sub-locality"}
                                autoComplete="off"
                                className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors"
                            />
                        </div>

                        {/* Society / Apartment with Duplicate Detection & Suggestion (§ 5A & § 5B) */}
                        <div className="flex flex-col gap-2 w-full relative">
                            <div className="flex items-center justify-between gap-1 mb-1">
                                <Label htmlFor="society" className="brandColor text-sm sm:text-base font-medium block">
                                    {t("societyApartment") && t("societyApartment") !== "societyApartment" ? t("societyApartment") : (t("societyApartmentName") && t("societyApartmentName") !== "societyApartmentName" ? t("societyApartmentName") : "Society/Apartment")}
                                </Label>
                                <button
                                    type="button"
                                    onClick={() => setShowSuggestModal(true)}
                                    className="text-xs text-primary font-semibold hover:underline flex items-center gap-1"
                                >
                                    <HiOutlinePlusCircle className="w-3.5 h-3.5" />
                                    <span>{t("suggestSociety") || "+ Suggest Missing"}</span>
                                </button>
                            </div>
                            <Input
                                type="text"
                                id="society"
                                value={selectedLocationAddress.society || ''}
                                onChange={(e) => setSelectedLocationAddress(prev => ({ 
                                    ...prev, 
                                    society: e.target.value,
                                    // Reset project_suggestion_id if user modifies text
                                    project_suggestion_id: prev.society !== e.target.value ? null : prev.project_suggestion_id 
                                }))}
                                placeholder={t("enterSocietyApartment") && t("enterSocietyApartment") !== "enterSocietyApartment" ? t("enterSocietyApartment") : "e.g. Society/Apartment Name, Tower, Complex"}
                                autoComplete="off"
                                className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors"
                            />

                            {/* Pending Suggestion Badge */}
                            {selectedLocationAddress.project_suggestion_id && (
                                <div className="mt-1 flex items-center gap-1.5 text-xs text-success bg-success/10 border border-success/20 px-2.5 py-1 rounded-md">
                                    <HiOutlineCheckCircle className="w-4 h-4 text-success shrink-0" />
                                    <span>Linked to Pending Society Suggestion (Under Review)</span>
                                </div>
                            )}

                            {/* Duplicate / Existing Candidates Dropdown */}
                            {duplicateCandidates.length > 0 && (
                                <div className="absolute top-full start-0 end-0 mt-1 z-50 bg-popover text-popover-foreground border border-border rounded-2xl shadow-card p-2.5 max-h-56 overflow-y-auto">
                                    <div className="flex items-center justify-between text-xs text-muted-foreground font-semibold mb-2 px-1">
                                        <span>Existing Developments Found (Click to select):</span>
                                        <button type="button" onClick={() => setDuplicateCandidates([])} className="text-muted-foreground hover:text-foreground">✕</button>
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        {duplicateCandidates.map((cand) => (
                                            <button
                                                key={`${cand.type}-${cand.id}`}
                                                type="button"
                                                onClick={() => handleSelectExistingCandidate(cand)}
                                                className="text-start p-2 rounded-xl hover:bg-muted transition-colors border border-transparent hover:border-border flex flex-col gap-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="font-semibold text-sm text-foreground">{cand.name}</span>
                                                    <span className="text-[10px] px-1.5 py-0.5 rounded font-bold uppercase bg-info/10 text-info">
                                                        {cand.type}
                                                    </span>
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    {cand.locality ? `${cand.locality}, ` : ''}{cand.city || ''}
                                                    {cand.distance_m ? ` • ${cand.distance_m}m away` : ''}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Zip / Pin Code */}
                        <div className="flex flex-col gap-2 w-full">
                            <div className="flex items-center gap-1 mb-1">
                                <Label htmlFor="pincode" className="brandColor text-sm sm:text-base font-medium block">
                                    {t("zipPinCode") && t("zipPinCode") !== "zipPinCode" ? t("zipPinCode") : (t("pinZipCode") && t("pinZipCode") !== "pinZipCode" ? t("pinZipCode") : "Zip/Pin Code")}
                                </Label>
                            </div>
                            <Input
                                type="text"
                                id="pincode"
                                value={selectedLocationAddress.pincode || ''}
                                onChange={(e) => setSelectedLocationAddress(prev => ({ ...prev, pincode: e.target.value }))}
                                placeholder={t("enterZipPinCode") && t("enterZipPinCode") !== "enterZipPinCode" ? t("enterZipPinCode") : "e.g. 360001 (Zip/Pin Code)"}
                                autoComplete="off"
                                className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors"
                            />
                        </div>
                    </div>

                    {/* Row 3: Landmark & Coordinates (Latitude / Longitude) */}
                    <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-start">
                        {/* Landmark */}
                        <div className="flex flex-col gap-2 w-full">
                            <div className="flex items-center gap-1 mb-1">
                                <Label htmlFor="landmark" className="brandColor text-sm sm:text-base font-medium block">
                                    {t("landmark") && t("landmark") !== "landmark" ? t("landmark") : "Landmark"}
                                </Label>
                            </div>
                            <Input
                                type="text"
                                id="landmark"
                                value={selectedLocationAddress.landmark || ''}
                                onChange={(e) => setSelectedLocationAddress(prev => ({ ...prev, landmark: e.target.value }))}
                                placeholder={t("enterLandmark") && t("enterLandmark") !== "enterLandmark" ? t("enterLandmark") : "e.g. Near Landmark, Main Road, Metro"}
                                autoComplete="off"
                                className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors"
                            />
                        </div>

                        {/* Latitude */}
                        <div className="flex flex-col gap-2 w-full">
                            <div className="flex items-center gap-1 mb-1">
                                <Label htmlFor="latitude" className="brandColor text-sm sm:text-base font-medium block">
                                    {t("latitude") || "Latitude"}
                                </Label>
                                <span className="redColor font-medium">*</span>
                            </div>
                            <Input
                                type="text"
                                id="latitude"
                                value={selectedLocationAddress.latitude || ''}
                                onChange={(e) => setSelectedLocationAddress(prev => ({ ...prev, latitude: e.target.value }))}
                                placeholder={t("enterLatitude") || "Enter latitude"}
                                autoComplete="off"
                                className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors font-mono"
                            />
                        </div>

                        {/* Longitude */}
                        <div className="flex flex-col gap-2 w-full">
                            <div className="flex items-center gap-1 mb-1">
                                <Label htmlFor="longitude" className="brandColor text-sm sm:text-base font-medium block">
                                    {t("longitude") || "Longitude"}
                                </Label>
                                <span className="redColor font-medium">*</span>
                            </div>
                            <Input
                                type="text"
                                id="longitude"
                                value={selectedLocationAddress.longitude || ''}
                                onChange={(e) => setSelectedLocationAddress(prev => ({ ...prev, longitude: e.target.value }))}
                                placeholder={t("enterLongitude") || "Enter longitude"}
                                autoComplete="off"
                                className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors font-mono"
                            />
                        </div>
                    </div>

                    {/* Row 4: Full Address */}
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
                            className="w-full min-h-[90px] p-4 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors resize-y"
                        />
                    </div>
                </div>
            </div>

            {/* Section 2: Map location Card */}
            <div className="w-full bg-card text-card-foreground rounded-2xl border newBorderColor shadow-card flex flex-col justify-start items-start overflow-hidden">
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

            {/* Modal: Suggest Missing Society (§ 5A) */}
            {showSuggestModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-card text-card-foreground border border-border rounded-2xl max-w-md w-full p-6 shadow-card relative">
                        <button
                            type="button"
                            onClick={() => setShowSuggestModal(false)}
                            className="absolute top-4 end-4 text-muted-foreground hover:text-foreground text-lg font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
                        >
                            ✕
                        </button>
                        <h4 className="text-lg font-bold text-foreground mb-1">
                            {t("suggestSocietyTitle") || "Suggest Missing Society / Complex"}
                        </h4>
                        <p className="text-xs text-muted-foreground mb-4">
                            {t("suggestSocietyDesc") || "Can't find your society? Submit its details. You can post your advertisement immediately while our moderators verify the canonical record."}
                        </p>

                        <form onSubmit={handleSuggestSubmit} className="flex flex-col gap-3">
                            <div>
                                <Label className="text-xs font-semibold text-foreground mb-1 block">
                                    {t("societyName") || "Society / Project Name"} *
                                </Label>
                                <Input
                                    type="text"
                                    required
                                    value={suggestForm.name}
                                    onChange={(e) => setSuggestForm(prev => ({ ...prev, name: e.target.value }))}
                                    placeholder="e.g. Godrej Garden City, Tower C"
                                    className="w-full h-10 px-3 text-sm border border-input rounded-xl"
                                />
                            </div>

                            <div>
                                <Label className="text-xs font-semibold text-foreground mb-1 block">
                                    {t("developmentType") || "Type"}
                                </Label>
                                <select
                                    value={suggestForm.type}
                                    onChange={(e) => setSuggestForm(prev => ({ ...prev, type: e.target.value }))}
                                    className="w-full h-10 px-3 text-sm border border-input rounded-xl bg-background text-foreground"
                                >
                                    <option value="society">Society / Apartment Complex</option>
                                    <option value="project">Builder Project</option>
                                    <option value="township">Township</option>
                                </select>
                            </div>

                            <div>
                                <Label className="text-xs font-semibold text-foreground mb-1 block">
                                    {t("addressOrLandmark") || "Address or Nearby Landmark"}
                                </Label>
                                <Input
                                    type="text"
                                    value={suggestForm.address}
                                    onChange={(e) => setSuggestForm(prev => ({ ...prev, address: e.target.value }))}
                                    placeholder="e.g. Near SG Highway, Behind Sola Civil"
                                    className="w-full h-10 px-3 text-sm border border-input rounded-xl"
                                />
                            </div>

                            <div className="flex justify-end gap-2 mt-3 pt-2 border-t border-border">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setShowSuggestModal(false)}
                                    className="px-4 py-2 text-sm rounded-xl"
                                >
                                    {t("cancel") || "Cancel"}
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={isSubmittingSuggestion || !suggestForm.name.trim()}
                                    className="px-5 py-2 text-sm bg-primary text-primary-foreground rounded-xl"
                                >
                                    {isSubmittingSuggestion ? "Submitting..." : (t("submitSuggestion") || "Link & Submit")}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LocationComponent
