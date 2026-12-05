"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/router";
import { getLocationAutocompleteApi } from "@/api/apiRoutes";
import { useTranslation } from "../context/TranslationContext";
import { 
  BiBuilding, 
  BiBuildingHouse, 
  BiMapPin, 
  BiNavigation, 
  BiPin, 
  BiSearch 
} from "react-icons/bi";
import { IoCloseCircle, IoLocationSharp } from "react-icons/io5";

export default function SmartLocationTypeahead({
  placeholder = "Search Locality, Society, Project or Pincode...",
  cityId = null,
  onSelect,
  initialValue = "",
  className = "",
  showNavigateToSociety = true,
}) {
  const router = useRouter();
  const t = useTranslation();
  const { lang } = router?.query;
  const currentLang = typeof lang === "string" ? lang : "en";

  const [query, setQuery] = useState(initialValue);
  const [loading, setLoading] = useState(false);
  const [groupedResults, setGroupedResults] = useState({
    localities: [],
    societies: [],
    projects: [],
    landmarks: [],
    pincodes: [],
  });
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const debounceTimer = useRef(null);

  useEffect(() => {
    setQuery(initialValue);
  }, [initialValue]);

  // Click outside listener
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchSuggestions = useCallback(async (searchQuery) => {
    if (!searchQuery || searchQuery.trim().length < 2) {
      setGroupedResults({
        localities: [],
        societies: [],
        projects: [],
        landmarks: [],
        pincodes: [],
      });
      setIsOpen(false);
      return;
    }

    setLoading(true);
    try {
      const res = await getLocationAutocompleteApi({
        q: searchQuery.trim(),
        city_id: cityId,
        limit: 20,
      });

      if (res && res.grouped) {
        setGroupedResults(res.grouped);
        const hasResults = Object.values(res.grouped).some((arr) => arr?.length > 0);
        setIsOpen(hasResults);
      } else if (res && Array.isArray(res.data)) {
        // Fallback for flat array
        const localities = res.data.filter((item) => item.type === "locality");
        const societies = res.data.filter((item) => item.type === "society");
        setGroupedResults({
          localities,
          societies,
          projects: [],
          landmarks: [],
          pincodes: [],
        });
        setIsOpen(res.data.length > 0);
      }
    } catch (err) {
      console.error("Autocomplete error:", err);
    } finally {
      setLoading(false);
    }
  }, [cityId]);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setQuery(val);

    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      fetchSuggestions(val);
    }, 250);
  };

  const handleItemSelect = (item) => {
    setQuery(item.name);
    setIsOpen(false);

    if (onSelect) {
      onSelect(item);
    } else if (item.type === "society" && showNavigateToSociety) {
      router.push(`/societies/${item.slug}?lang=${currentLang}`);
    } else if (item.type === "locality") {
      router.push(`/properties?locality=${item.id}&lang=${currentLang}`);
    }
  };

  const handleClear = () => {
    setQuery("");
    setIsOpen(false);
    setGroupedResults({
      localities: [],
      societies: [],
      projects: [],
      landmarks: [],
      pincodes: [],
    });
  };

  const hasAnyResults = Object.values(groupedResults).some((arr) => arr?.length > 0);

  return (
    <div className={`relative w-full ${className}`} ref={containerRef}>
      {/* Search Input Box */}
      <div className="relative flex items-center w-full">
        <div className="absolute start-3.5 text-muted-foreground pointer-events-none">
          {loading ? (
            <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          ) : (
            <BiSearch className="w-5 h-5 text-muted-foreground" />
          )}
        </div>
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => {
            if (hasAnyResults) setIsOpen(true);
          }}
          placeholder={placeholder}
          className="w-full ps-10 pe-10 py-2.5 rounded-xl border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring shadow-xs transition-all"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className="absolute end-3 text-muted-foreground hover:text-foreground rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <IoCloseCircle className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Grouped Autocomplete Dropdown */}
      {isOpen && (
        <div className="absolute start-0 end-0 top-full mt-2 bg-popover text-popover-foreground rounded-2xl shadow-card border border-border max-h-96 overflow-y-auto z-50 py-2 divide-y divide-border/60">
          {/* 1. Localities */}
          {groupedResults.localities?.length > 0 && (
            <div className="py-1">
              <div className="px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-success flex items-center gap-1.5">
                <BiMapPin className="w-3.5 h-3.5" /> Localities
              </div>
              {groupedResults.localities.map((loc) => (
                <button
                  key={`loc-${loc.id}`}
                  type="button"
                  onClick={() => handleItemSelect(loc)}
                  className="w-full text-start px-3.5 py-2 hover:bg-muted/70 flex items-center justify-between group transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="min-w-0 pe-2">
                    <div className="text-xs font-semibold text-foreground group-hover:text-primary truncate">
                      {loc.name}
                    </div>
                    <div className="text-[11px] text-muted-foreground truncate">
                      {loc.display_name}
                    </div>
                  </div>
                  {loc.avg_resale_sqft && (
                    <span className="flex-shrink-0 text-[10px] font-medium bg-success/10 text-success px-2 py-0.5 rounded-full">
                      Avg ₹{Number(loc.avg_resale_sqft).toLocaleString()}/sqft
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* 2. Societies & Townships */}
          {groupedResults.societies?.length > 0 && (
            <div className="py-1">
              <div className="px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-info flex items-center gap-1.5">
                <BiBuildingHouse className="w-3.5 h-3.5" /> Societies & Townships
              </div>
              {groupedResults.societies.map((soc) => (
                <button
                  key={`soc-${soc.id}`}
                  type="button"
                  onClick={() => handleItemSelect(soc)}
                  className="w-full text-start px-3.5 py-2 hover:bg-muted/70 flex items-center justify-between group transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="min-w-0 pe-2">
                    <div className="text-xs font-semibold text-foreground group-hover:text-primary truncate">
                      {soc.name}
                    </div>
                    <div className="text-[11px] text-muted-foreground truncate">
                      {soc.display_name}
                    </div>
                  </div>
                  {soc.avg_sqft_rate && (
                    <span className="flex-shrink-0 text-[10px] font-medium bg-info/10 text-info px-2 py-0.5 rounded-full">
                      ₹{Number(soc.avg_sqft_rate).toLocaleString()}/sqft
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* 3. Builder Projects */}
          {groupedResults.projects?.length > 0 && (
            <div className="py-1">
              <div className="px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-warning flex items-center gap-1.5">
                <BiBuilding className="w-3.5 h-3.5" /> Projects & Townships
              </div>
              {groupedResults.projects.map((proj) => (
                <button
                  key={`proj-${proj.id}`}
                  type="button"
                  onClick={() => handleItemSelect(proj)}
                  className="w-full text-start px-3.5 py-2 hover:bg-muted/70 flex items-center justify-between group transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="min-w-0 pe-2">
                    <div className="text-xs font-semibold text-foreground group-hover:text-primary truncate">
                      {proj.name}
                    </div>
                    <div className="text-[11px] text-muted-foreground truncate">
                      {proj.location || proj.city}
                    </div>
                  </div>
                  <span className="flex-shrink-0 text-[10px] font-medium bg-warning/15 text-warning px-2 py-0.5 rounded-full">
                    Project
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* 4. Landmarks */}
          {groupedResults.landmarks?.length > 0 && (
            <div className="py-1">
              <div className="px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                <BiNavigation className="w-3.5 h-3.5" /> Landmarks
              </div>
              {groupedResults.landmarks.map((lm, idx) => (
                <button
                  key={`lm-${idx}`}
                  type="button"
                  onClick={() => handleItemSelect(lm)}
                  className="w-full text-start px-3.5 py-2 hover:bg-muted/70 flex items-center justify-between group transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-foreground group-hover:text-primary truncate">
                      {lm.name}
                    </div>
                    <div className="text-[11px] text-muted-foreground truncate">
                      {lm.display_name}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* 5. Pincodes */}
          {groupedResults.pincodes?.length > 0 && (
            <div className="py-1">
              <div className="px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <BiPin className="w-3.5 h-3.5" /> Pincodes
              </div>
              {groupedResults.pincodes.map((pin, idx) => (
                <button
                  key={`pin-${idx}`}
                  type="button"
                  onClick={() => handleItemSelect(pin)}
                  className="w-full text-start px-3.5 py-2 hover:bg-muted/70 flex items-center justify-between group transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="text-xs font-semibold text-foreground truncate">
                    {pin.display_name}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
