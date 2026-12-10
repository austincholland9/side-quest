"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Search } from "lucide-react";
import { loadMapsLibrary } from "@/lib/maps/loader";
import type { LatLng } from "@/lib/geo/distance";

export type PickedPlace = LatLng & { label: string };

type Suggestion = { id: string; main: string; secondary: string; prediction: google.maps.places.PlacePrediction };

type PlaceSearchProps = {
  /** Biases results toward what's on screen. */
  near: LatLng | null;
  onPick: (place: PickedPlace) => void;
};

/**
 * Place search with the Places API (New) Autocomplete Data API.
 * One session token per search, ended by the details lookup on pick.
 * Only display name, address and location are requested.
 */
export function PlaceSearch({ near, onPick }: PlaceSearchProps) {
  const listId = useId();
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const tokenRef = useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const requestRef = useRef(0);
  const nearRef = useRef(near);
  useEffect(() => {
    nearRef.current = near;
  }, [near]);

  useEffect(() => {
    const input = query.trim();
    if (input.length < 2) return;
    const requestId = ++requestRef.current;
    const timer = setTimeout(async () => {
      try {
        const { AutocompleteSessionToken, AutocompleteSuggestion } = await loadMapsLibrary("places");
        tokenRef.current ??= new AutocompleteSessionToken();
        const { suggestions } = await AutocompleteSuggestion.fetchAutocompleteSuggestions({
          input,
          sessionToken: tokenRef.current,
          ...(nearRef.current ? { locationBias: { center: nearRef.current, radius: 20000 }, origin: nearRef.current } : {}),
        });
        if (requestId !== requestRef.current) return;
        setItems(
          suggestions
            .map((s) => s.placePrediction)
            .filter((p): p is google.maps.places.PlacePrediction => Boolean(p))
            .slice(0, 5)
            .map((p) => ({
              id: p.placeId,
              main: p.mainText?.text ?? p.text.text,
              secondary: p.secondaryText?.text ?? "",
              prediction: p,
            })),
        );
        setOpen(true);
        setError(null);
      } catch {
        if (requestId === requestRef.current) setError("Search isn't working right now.");
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  // Short queries show nothing, without clearing state inside the effect.
  const visible = query.trim().length >= 2 ? items : [];

  async function pick(s: Suggestion) {
    setOpen(false);
    try {
      const place = s.prediction.toPlace();
      await place.fetchFields({ fields: ["displayName", "formattedAddress", "location"] });
      tokenRef.current = null; // the session ends with this lookup
      const loc = place.location;
      if (!loc) throw new Error("no location");
      const label = place.displayName ?? s.main;
      setQuery(label);
      setItems([]);
      onPick({ lat: loc.lat(), lng: loc.lng(), label });
    } catch {
      setError("Couldn't find that place. Try another.");
    }
  }

  return (
    <div className="relative">
      <label htmlFor={`${listId}-input`} className="sr-only">
        Search for a place
      </label>
      <div className="flex h-12 items-center gap-2 border border-field-line bg-field px-3 focus-within:border-pink">
        <Search aria-hidden size={18} className="text-ink-muted" />
        <input
          id={`${listId}-input`}
          type="search"
          role="combobox"
          aria-expanded={open && visible.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => visible.length > 0 && setOpen(true)}
          placeholder="Search a place or address"
          className="h-full flex-1 bg-transparent text-ink placeholder:text-ink-muted focus:outline-none"
        />
      </div>
      {open && visible.length > 0 ? (
        <ul id={listId} role="listbox" className="absolute inset-x-0 top-full z-10 border border-t-0 border-field-line bg-panel shadow-lg">
          {visible.map((s) => (
            <li key={s.id} role="option" aria-selected={false}>
              <button type="button" onClick={() => pick(s)} className="block min-h-tap w-full px-3 py-2 text-left hover:bg-field">
                <span className="block text-ink">{s.main}</span>
                {s.secondary ? <span className="block text-sm text-ink-muted">{s.secondary}</span> : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {error ? <p className="mt-1 text-sm text-pink-soft">{error}</p> : null}
    </div>
  );
}
