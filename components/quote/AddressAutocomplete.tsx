"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { loadGoogleMaps } from "@/lib/google-maps-client";

interface AddressAutocompleteProps {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  onPlaceSelect?: (place: {
    address: string;
    lat: number;
    lng: number;
  }) => void;
  required?: boolean;
  error?: string;
}

interface SuggestionItem {
  id: string;
  text: string;
  secondaryText?: string;
  placePrediction?: google.maps.places.PlacePrediction;
  placeId?: string;
}

const inputClasses = [
  "w-full bg-navy-800/60 border border-silver-700/30",
  "text-cream placeholder:text-silver-700",
  "px-4 py-3.5 text-sm",
  "transition-all duration-200",
  "focus:outline-none focus:border-gold/60 focus:bg-navy-800/80",
  "focus:shadow-[0_0_0_1px_rgba(201,169,110,0.2)]",
  "hover:border-silver-700/50",
  "rounded-none",
].join(" ");

function formatPlacesError(err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  if (/ApiNotActivated|not authorized|PERMISSION_DENIED/i.test(message)) {
    return "Places API etkin değil. Google Cloud → Library'de Places API (New) ve Places API'yi Enable edin, key kısıtlamalarına ekleyin.";
  }
  if (/referer|referrer|HTTP_REFERRER/i.test(message)) {
    return "API key referrer hatası. http://localhost:3000/* ekleyin.";
  }
  return `Adres önerileri yüklenemedi: ${message}`;
}

export default function AddressAutocomplete({
  id,
  label,
  placeholder,
  value,
  onChange,
  onPlaceSelect,
  required,
  error,
}: AddressAutocompleteProps) {
  const listId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sessionTokenRef =
    useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const onChangeRef = useRef(onChange);
  const onPlaceSelectRef = useRef(onPlaceSelect);

  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [placesError, setPlacesError] = useState("");
  const [dropdownRect, setDropdownRect] = useState({
    top: 0,
    left: 0,
    width: 0,
  });
  const [mounted, setMounted] = useState(false);

  onChangeRef.current = onChange;
  onPlaceSelectRef.current = onPlaceSelect;

  useEffect(() => {
    setMounted(true);
  }, []);

  const resetSessionToken = useCallback(async () => {
    const { places } = await loadGoogleMaps();
    sessionTokenRef.current = new places.AutocompleteSessionToken();
  }, []);

  useEffect(() => {
    resetSessionToken().catch((err) => {
      console.error("[AddressAutocomplete] init", err);
      setPlacesError(formatPlacesError(err));
    });
  }, [resetSessionToken]);

  const updateDropdownPosition = useCallback(() => {
    if (!inputRef.current) return;
    const rect = inputRef.current.getBoundingClientRect();
    setDropdownRect({
      top: rect.bottom + 4,
      left: rect.left,
      width: rect.width,
    });
  }, []);

  const applySuggestions = useCallback(
    (mapped: SuggestionItem[]) => {
      setSuggestions(mapped);
      setOpen(mapped.length > 0);
      setActiveIndex(-1);
      setPlacesError(mapped.length === 0 ? "Eşleşen adres bulunamadı." : "");
      if (mapped.length > 0) updateDropdownPosition();
    },
    [updateDropdownPosition]
  );

  const fetchLegacySuggestions = useCallback(
    async (
      places: google.maps.PlacesLibrary,
      input: string,
      sessionToken: google.maps.places.AutocompleteSessionToken
    ) => {
      const service = new places.AutocompleteService();
      const { predictions } = await service.getPlacePredictions({
        input,
        componentRestrictions: { country: "us" },
        sessionToken,
      });

      return predictions.map((prediction) => ({
        id: prediction.place_id,
        text: prediction.description,
        secondaryText: prediction.structured_formatting?.secondary_text,
        placeId: prediction.place_id,
      }));
    },
    []
  );

  const fetchSuggestions = useCallback(
    async (input: string) => {
      if (input.trim().length < 2) {
        setSuggestions([]);
        setOpen(false);
        setActiveIndex(-1);
        setPlacesError("");
        return;
      }

      try {
        const { places } = await loadGoogleMaps();
        if (!sessionTokenRef.current) {
          sessionTokenRef.current = new places.AutocompleteSessionToken();
        }
        const sessionToken = sessionTokenRef.current;

        try {
          const { suggestions: results } =
            await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
              input,
              includedRegionCodes: ["us"],
              region: "us",
              sessionToken,
            });

          const mapped = results
            .map((item) => item.placePrediction)
            .filter(
              (prediction): prediction is google.maps.places.PlacePrediction =>
                Boolean(prediction)
            )
            .map((prediction) => ({
              id: prediction.placeId,
              text: prediction.text.text,
              secondaryText: prediction.secondaryText?.text,
              placePrediction: prediction,
            }));

          applySuggestions(mapped);
          return;
        } catch (newApiError) {
          console.warn("[AddressAutocomplete] New Places API failed, trying legacy", newApiError);
          const legacyMapped = await fetchLegacySuggestions(
            places,
            input,
            sessionToken
          );
          applySuggestions(legacyMapped);
        }
      } catch (err) {
        console.error("[AddressAutocomplete] suggestions", err);
        setSuggestions([]);
        setOpen(false);
        setActiveIndex(-1);
        setPlacesError(formatPlacesError(err));
      }
    },
    [applySuggestions, fetchLegacySuggestions]
  );

  const handleSelect = useCallback(
    async (suggestion: SuggestionItem) => {
      setOpen(false);
      setSuggestions([]);
      setActiveIndex(-1);
      setPlacesError("");

      try {
        const { places } = await loadGoogleMaps();
        const place = suggestion.placePrediction
          ? suggestion.placePrediction.toPlace()
          : new places.Place({ id: suggestion.placeId ?? suggestion.id });

        await place.fetchFields({
          fields: ["formattedAddress", "displayName", "location"],
        });

        const address =
          place.formattedAddress || place.displayName || suggestion.text;
        onChangeRef.current(address);

        const location = place.location;
        if (location && onPlaceSelectRef.current) {
          onPlaceSelectRef.current({
            address,
            lat: location.lat(),
            lng: location.lng(),
          });
        }

        await resetSessionToken();
      } catch (err) {
        console.error("[AddressAutocomplete] select", err);
        onChangeRef.current(suggestion.text);
        await resetSessionToken();
      }
    },
    [resetSessionToken]
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !wrapperRef.current?.contains(target) &&
        !(target as Element).closest?.(`[data-autocomplete-list="${listId}"]`)
      ) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };

    const handleReposition = () => {
      if (open) updateDropdownPosition();
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [listId, open, updateDropdownPosition]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const dropdown =
    open && suggestions.length > 0 ? (
      <ul
        id={listId}
        data-autocomplete-list={listId}
        role="listbox"
        style={{
          position: "fixed",
          top: dropdownRect.top,
          left: dropdownRect.left,
          width: dropdownRect.width,
          zIndex: 9999,
        }}
        className="max-h-56 overflow-y-auto border border-gold/20 bg-navy-800 shadow-card"
      >
        {suggestions.map((suggestion, index) => (
          <li key={suggestion.id} role="option">
            <button
              type="button"
              aria-selected={index === activeIndex}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => void handleSelect(suggestion)}
              className={[
                "w-full text-left px-4 py-3 text-sm text-cream transition-colors",
                index === activeIndex
                  ? "bg-gold/15 text-gold"
                  : "hover:bg-navy-700/80",
              ].join(" ")}
            >
              <span className="block">{suggestion.text}</span>
              {suggestion.secondaryText && (
                <span className="block text-xs text-silver-500 mt-0.5">
                  {suggestion.secondaryText}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    ) : null;

  return (
    <div className="flex flex-col gap-1.5" ref={wrapperRef}>
      <label
        htmlFor={id}
        className="text-xs font-medium tracking-[0.1em] uppercase text-silver-400"
      >
        {label}
        {required && (
          <span className="text-gold ml-1" aria-hidden="true">
            *
          </span>
        )}
      </label>

      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          type="text"
          value={value}
          onChange={(e) => {
            const next = e.target.value;
            onChange(next);
            if (debounceRef.current) clearTimeout(debounceRef.current);
            debounceRef.current = setTimeout(() => {
              void fetchSuggestions(next);
            }, 280);
          }}
          onFocus={() => {
            updateDropdownPosition();
            if (suggestions.length > 0) setOpen(true);
          }}
          onKeyDown={(e) => {
            if (!open || suggestions.length === 0) return;

            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActiveIndex((prev) =>
                prev < suggestions.length - 1 ? prev + 1 : 0
              );
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIndex((prev) =>
                prev > 0 ? prev - 1 : suggestions.length - 1
              );
            } else if (e.key === "Enter" && activeIndex >= 0) {
              e.preventDefault();
              void handleSelect(suggestions[activeIndex]);
            } else if (e.key === "Escape") {
              setOpen(false);
              setActiveIndex(-1);
            }
          }}
          placeholder={placeholder}
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-invalid={!!error}
          className={inputClasses}
        />
      </div>

      {mounted && dropdown ? createPortal(dropdown, document.body) : null}

      {placesError && !error && (
        <p className="text-xs text-silver-500 leading-relaxed">{placesError}</p>
      )}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}
