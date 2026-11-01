import { useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { getRequiredListingLanguage } from "@/utils/listingCountryHelpers";

// Resolves the language the listing text must be written in and opens that pill whenever it changes (mount, country change)
export const useRequiredListingLanguage = ({ listingCountry, languages, setSelectedLanguage }) => {
    const defaultLanguageCode = useSelector((state) => state.LanguageSettings?.default_language);
    const requiredLanguage = useMemo(
        () => getRequiredListingLanguage({ listingCountry, languages, defaultLanguageCode }),
        [listingCountry, languages, defaultLanguageCode]
    );
    const requiredKey = requiredLanguage?.code ?? null;

    // Keyed on the code only, so a manual pill click is never undone by a re-render
    useEffect(() => {
        if (requiredLanguage) {
            setSelectedLanguage(requiredLanguage);
        }
    }, [requiredKey]);

    return requiredLanguage;
};
