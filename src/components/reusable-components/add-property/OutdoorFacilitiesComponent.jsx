import { useTranslation } from '@/components/context/TranslationContext'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useSelector } from 'react-redux'
import { HiOutlineMapPin } from 'react-icons/hi2'

// Outdoor Facilities Component
const OutdoorFacilitiesComponent = ({
    facilities,
    handleTabChange,
    facilityDistances,
    handleDistanceChange,
    isEditing = false,
    hideFooter = false
}) => {
    const t = useTranslation()
    const webSettings = useSelector((state) => state.WebSetting?.data)
    const distanceUnit = (webSettings?.distance_option || 'km').toLowerCase()
    const distancePlaceholder = `0 ${distanceUnit.toUpperCase()}`
    const nearbyAmenitiesSubtitle = (t("nearbyAmenitiesDesc") || "Distance in {{unit}}. Leave blank if not applicable.")
        .replace(/\{\{unit\}\}|\{unit\}/g, distanceUnit)

    return (
        <div className="flex flex-col gap-6 w-full">
            <div className="w-full bg-card text-card-foreground rounded-2xl border newBorderColor shadow-card flex flex-col justify-start items-start overflow-hidden">
                {/* Header */}
                <div className="w-full p-3 sm:p-4 border-b newBorderColor flex items-center gap-3 sm:gap-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl primaryBgLight12 flex items-center justify-center shrink-0">
                        <HiOutlineMapPin className="w-5 h-5 sm:w-6 sm:h-6 primaryColor" />
                    </div>
                    <div className="flex-1 flex flex-col justify-start items-start gap-0.5">
                        <h3 className="brandColor text-lg sm:text-xl font-bold leading-tight sm:leading-6">
                            {t("nearbyAmenities")}
                        </h3>
                        <p className="leadColor text-sm sm:text-base font-medium leading-5 sm:leading-6">
                            {nearbyAmenitiesSubtitle}
                        </p>
                    </div>
                </div>

                {/* Content: Amenities Grid */}
                <div className="w-full p-3 sm:p-4 md:p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 items-start">
                    {facilities && facilities.map((facility) => (
                        <div key={facility.id} className="flex flex-col gap-2 w-full min-w-0">
                            <Label
                                htmlFor={`facility-${facility.id}`}
                                title={facility.translated_name || facility.name}
                                className="brandColor text-sm sm:text-base font-medium truncate block max-w-full leading-6 h-6 cursor-pointer"
                            >
                                {facility.translated_name || facility.name}
                            </Label>
                            <Input
                                id={`facility-${facility.id}`}
                                type="number"
                                min="0"
                                value={facilityDistances[facility.id] || ""}
                                onChange={(e) => handleDistanceChange(facility.id, e.target.value)}
                                placeholder={distancePlaceholder}
                                className="w-full h-12 px-4 py-3 primaryBackgroundBg border newBorderColor rounded-lg text-sm sm:text-base brandColor placeholder:leadColor focus:outline-none focus:primaryBorderColor transition-colors"
                            />
                        </div>
                    ))}
                </div>
            </div>

            {!hideFooter && (
                <div className="flex justify-end mt-4">
                    <Button
                        onClick={() => handleTabChange("seoSettings")}
                        className="px-10 py-5"
                    >
                        {isEditing ? t("save") : t("next")}
                    </Button>
                </div>
            )}
        </div>
    );
}

export default OutdoorFacilitiesComponent