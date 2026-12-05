import { useTranslation } from '@/components/context/TranslationContext'

// Property Rent Duration Component
const PropertyRentDuration = ({ value, onChange, name = "rentDuration" }) => {
    const t = useTranslation()

    const durations = [
        { value: "Daily", label: t("daily") },
        { value: "Monthly", label: t("monthly") },
        { value: "Yearly", label: t("yearly") },
        { value: "Quarterly", label: t("quarterly") },
    ]

    return (
        <div className="w-full primaryBackgroundBg border newBorderColor rounded-xl p-3 sm:p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {durations.map((duration) => {
                const isSelected = (value || "").toLowerCase() === duration.value.toLowerCase()
                return (
                    <button
                        key={duration.value}
                        type="button"
                        onClick={() => onChange(duration.value, name)}
                        className="bg-card text-card-foreground rounded-xl p-3 sm:p-3.5 flex items-center gap-3 cursor-pointer select-none transition-all hover:bg-muted text-start w-full border border-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <div className="w-5 h-5 rounded-full border-[1.5px] brandBorder flex items-center justify-center shrink-0">
                            {isSelected && (
                                <div className="w-3 h-3 rounded-full primaryBg" />
                            )}
                        </div>
                        <span className="brandColor text-sm sm:text-base font-medium">
                            {duration.label}
                        </span>
                    </button>
                )
            })}
        </div>
    )
}

export default PropertyRentDuration