"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { getMapPlacesListApi, getMapDetailsApi } from "@/api/apiRoutes";
import { parsePlaceSuggestions, parsePlaceDetails } from "@/utils/googlePlaces";
import { isOpenStreetMapProvider } from "@/utils/mapProvider";
import { useTranslation } from "@/components/context/TranslationContext";
import { IoLocationOutline } from "react-icons/io5";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";

const CustomLocationAutocomplete = ({
    value = "",
    onChange,
    onPlaceSelect,
    placeholder,
    className = "",
    disabled = false,
    debounceMs = 1000,
    maxResults = 10,
    inputProps = {},
    isPropertyOrProjectOperation = false,
    country_id,
    loading = false
}) => {
    const t = useTranslation();

    const webSettings = useSelector((state) => state.WebSetting?.data)
    const isOSM = isOpenStreetMapProvider(webSettings);

    const [suggestions, setSuggestions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const [inputValue, setInputValue] = useState(value);

    const inputRef = useRef(null);
    const suggestionRefs = useRef([]);
    const debounceRef = useRef(null);
    const containerRef = useRef(null);

    // Update input value when prop changes (including clearing to empty)
    useEffect(() => {
        setInputValue(value || "");
    }, [value]);

    // Debounced search function
    const debouncedSearch = useCallback(
        async (searchInput) => {
            if (!searchInput.trim() || searchInput.length < 2) {
                setSuggestions([]);
                setShowSuggestions(false);
                return;
            }

            setIsLoading(true);
            try {
                const response = await getMapPlacesListApi({
                    input: searchInput.trim(),
                    country_id
                });

                if (response?.error === false) {
                    const results = parsePlaceSuggestions(response?.data, isOSM);

                    setSuggestions(results);
                    setShowSuggestions(results.length > 0);
                } else {
                    setSuggestions([]);
                    setShowSuggestions(false);
                }
            } catch (error) {
                console.error("Error fetching place suggestions:", error);
                setSuggestions([]);
                setShowSuggestions(false);
            } finally {
                setIsLoading(false);
            }
        },
        [maxResults, isOSM, country_id]
    );

    // Handle input change with debouncing
    const handleInputChange = (e) => {
        const newValue = e.target.value;
        setInputValue(newValue);
        setSelectedIndex(-1);

        // Call onChange prop
        if (onChange) {
            onChange(e);
        }

        // Clear previous timeout
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        // Set new timeout for debounced search
        debounceRef.current = setTimeout(() => {
            debouncedSearch(newValue);
        }, debounceMs);
    };

    // Handle place selection
    const handlePlaceSelect = async (suggestion) => {
        setIsLoading(true);
        try {
            // Get detailed place information (pass suggestion coordinates when available so OSM fallback never loses position)
            const detailResponse = await getMapDetailsApi({
                place_id: suggestion.placeId,
                latitude: suggestion.lat != null ? String(suggestion.lat) : "",
                longitude: suggestion.lng != null ? String(suggestion.lng) : "",
                country_id
            });

            const parsedDetails = detailResponse?.error === false
                ? parsePlaceDetails(detailResponse?.data, isOSM)
                : null;

            if (parsedDetails) {
                // Prefer the canonical geocoded address from place details (why we fetch details after selecting a suggestion); suggestion.text/mainText are only a fallback when details lack a formattedAddress.
                setInputValue(!isPropertyOrProjectOperation ? parsedDetails.formattedAddress || suggestion.text || "" : suggestion.mainText || parsedDetails.formattedAddress || "");
                setShowSuggestions(false);
                setSelectedIndex(-1);

                if (parsedDetails.snapped) {
                    toast(`${t("locationSnappedToCountry")} ${parsedDetails.snappedCountryName}`.trim());
                }

                // Create a place object similar to Google Maps format
                const placeData = {
                    place_id: suggestion.placeId,
                    formatted_address: parsedDetails.formattedAddress || suggestion.text || "",
                    latitude: parsedDetails.latitude,
                    longitude: parsedDetails.longitude,
                    // Address components come straight from the parsed place details
                    address_components: parsedDetails.addressComponents,
                    // Additional data from suggestion
                    types: suggestion.types || [],
                };
                // Call onPlaceSelect callback
                if (onPlaceSelect) {
                    onPlaceSelect(placeData, parsedDetails);
                }
            } else {
                // Fallback: use suggestion data without detailed info
                setInputValue(!isPropertyOrProjectOperation ? suggestion.text || "" : suggestion.mainText || "");
                setShowSuggestions(false);
                setSelectedIndex(-1);

                if (onPlaceSelect) {
                    const fallbackPlaceData = {
                        place_id: suggestion.placeId,
                        formatted_address: suggestion.text || "",
                        latitude: undefined,
                        longitude: undefined,
                        address_components: [],
                        types: suggestion.types || [],
                    };
                    onPlaceSelect(fallbackPlaceData, {});
                }

                toast.error(t("errorFetchingPlaceDetails"));
            }
        } catch (error) {
            console.error("Error fetching place details:", error);

            // Fallback: still set the input value and call callback
            setInputValue(suggestion.text || "");
            setShowSuggestions(false);
            setSelectedIndex(-1);

            if (onPlaceSelect) {
                const fallbackPlaceData = {
                    place_id: suggestion.placeId,
                    formatted_address: suggestion.text || "",
                    latitude: undefined,
                    longitude: undefined,
                    address_components: [],
                    types: suggestion.types || [],
                };
                onPlaceSelect(fallbackPlaceData, {});
            }

            toast.error(t("errorFetchingPlaceDetails") || "Could not fetch place details");
        } finally {
            setIsLoading(false);
        }
    };

    // Handle keyboard navigation
    const handleKeyDown = (e) => {
        if (!showSuggestions || suggestions.length === 0) return;

        switch (e.key) {
            case "ArrowDown":
                e.preventDefault();
                setSelectedIndex(prev =>
                    prev < suggestions.length - 1 ? prev + 1 : 0
                );
                break;
            case "ArrowUp":
                e.preventDefault();
                setSelectedIndex(prev =>
                    prev > 0 ? prev - 1 : suggestions.length - 1
                );
                break;
            case "Enter":
                e.preventDefault();
                if (selectedIndex >= 0 && suggestions[selectedIndex]) {
                    handlePlaceSelect(suggestions[selectedIndex]);
                }
                break;
            case "Escape":
                setShowSuggestions(false);
                setSelectedIndex(-1);
                inputRef.current?.blur();
                break;
        }
    };

    // Handle input focus
    const handleInputFocus = () => {
        if (suggestions.length > 0) {
            setShowSuggestions(true);
        }
    };

    // Handle click outside to close suggestions
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setShowSuggestions(false);
                setSelectedIndex(-1);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Clean up timeout on unmount
    useEffect(() => {
        return () => {
            if (debounceRef.current) {
                clearTimeout(debounceRef.current);
            }
        };
    }, []);

    return (
        <div ref={containerRef} className="relative w-full">
            <div className="relative flex items-center">
                <input
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    onFocus={handleInputFocus}
                    placeholder={placeholder || t("enterLocation")}
                    className={`w-full  ${className}`}
                    disabled={disabled}
                    autoComplete="off"
                    {...inputProps}
                />

                {/* Loading indicator */}
                {isLoading && (
                    <div className="absolute end-3 flex items-center pointer-events-none">
                        <svg className="animate-spin h-5 w-5 text-muted-foreground" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                    </div>
                )}
            </div>

            {/* Suggestions dropdown */}
            {showSuggestions && suggestions.length > 0 && (
                <div className="absolute z-[9999] w-full mt-1.5 bg-popover text-popover-foreground border border-border rounded-xl shadow-soft-lg max-h-60 overflow-y-auto">
                    <ul className="py-1">
                        {suggestions.map((suggestion, index) => (
                            <li
                                key={suggestion.placeId || index}
                                ref={el => suggestionRefs.current[index] = el}
                                className={`px-4 py-3 cursor-pointer flex items-start gap-3 hover:bg-muted/70 transition-colors ${selectedIndex === index ? "bg-muted" : ""
                                    }`}
                                onClick={() => handlePlaceSelect(suggestion)}
                                onMouseEnter={() => setSelectedIndex(index)}
                            >
                                <IoLocationOutline className="h-5 w-5 text-muted-foreground mt-0.5 flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <div className="text-sm font-medium text-foreground truncate">
                                        {suggestion.mainText || suggestion.text}
                                    </div>
                                    {suggestion.secondaryText && (
                                        <div className="text-xs text-muted-foreground truncate">
                                            {suggestion.secondaryText}
                                        </div>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default CustomLocationAutocomplete;
