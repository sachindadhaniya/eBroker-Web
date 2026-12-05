// Custom Radio Button component for Listing Type (For Sale / For Rent)
const PropertyTypeRadio = ({ value, checked, onChange, label, name }) => {
    const handleClick = (e) => {
        onChange(e, name, value);
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            className="flex-1 primaryBackgroundBg rounded-xl p-4 cursor-pointer flex items-center gap-3 transition-colors text-start hover:bg-muted border border-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
            <div className="w-5 h-5 rounded-full border-[1.5px] brandBorder flex items-center justify-center shrink-0">
                {checked && (
                    <div className="w-3 h-3 rounded-full primaryBg" />
                )}
            </div>
            <span className="brandColor text-sm sm:text-base font-medium select-none">
                {label}
            </span>
        </button>
    )
}

export default PropertyTypeRadio