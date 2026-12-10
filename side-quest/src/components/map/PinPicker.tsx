"use client";

import { useEffect, useMemo, useState } from "react";
import { LocateFixed, X } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { LongPress } from "@/lib/maps/long-press";
import type { LatLng } from "@/lib/geo/distance";
import type { QuestType } from "@/lib/quests/catalog";
import { MapFallback } from "./MapFallback";
import { PlaceSearch, type PickedPlace } from "./PlaceSearch";
import { QuestPin } from "./QuestPin";
import { useGoogleMap } from "./useGoogleMap";
import { useMarker } from "./useMarker";

type PinPickerProps = {
  type: QuestType | null;
  required: boolean;
  error?: string;
};

const DROPPED_LABEL = "Dropped pin";

/**
 * Pick where the quest happens: search a place, or press and hold on the map.
 * Writes lat, lng and placeLabel as hidden form fields.
 */
export function PinPicker({ type, required, error }: PinPickerProps) {
  const [pin, setPin] = useState<PickedPlace | null>(null);
  const [center, setCenter] = useState<LatLng | null>(null);
  const [locating, setLocating] = useState(false);
  const { containerRef, state } = useGoogleMap(null);
  const map = state.status === "ready" ? state.map : null;

  useMarker(map, pin, <QuestPin type={type} progress={0} pulse />, pin?.label);

  const longPress = useMemo(
    () =>
      new LongPress<LatLng>((at) => {
        setPin({ ...at, label: DROPPED_LABEL });
        navigator.vibrate?.(15);
      }),
    [],
  );

  // Press and hold on the map drops the pin. Desktop right-click does too.
  useEffect(() => {
    if (!map) return;
    const point = (e: google.maps.MapMouseEvent) => {
      const ev = e.domEvent as PointerEvent | MouseEvent | TouchEvent;
      if ("touches" in ev && ev.touches[0]) return { x: ev.touches[0].clientX, y: ev.touches[0].clientY };
      if ("clientX" in ev) return { x: ev.clientX, y: ev.clientY };
      return { x: 0, y: 0 };
    };
    const listeners = [
      map.addListener("mousedown", (e: google.maps.MapMouseEvent) => {
        if (e.latLng) longPress.start(point(e), { lat: e.latLng.lat(), lng: e.latLng.lng() });
      }),
      map.addListener("mousemove", (e: google.maps.MapMouseEvent) => longPress.move(point(e))),
      map.addListener("mouseup", () => longPress.cancel()),
      map.addListener("dragstart", () => longPress.cancel()),
      map.addListener("zoom_changed", () => longPress.cancel()),
      map.addListener("contextmenu", (e: google.maps.MapMouseEvent) => {
        longPress.cancel();
        if (e.latLng) setPin({ lat: e.latLng.lat(), lng: e.latLng.lng(), label: DROPPED_LABEL });
      }),
      map.addListener("idle", () => {
        const c = map.getCenter();
        if (c) setCenter({ lat: c.lat(), lng: c.lng() });
      }),
    ];
    return () => {
      longPress.cancel();
      listeners.forEach((l) => l.remove());
    };
  }, [map, longPress]);

  // If location is already allowed, start the map where the person is.
  useEffect(() => {
    if (!map || !navigator.permissions) return;
    navigator.permissions
      .query({ name: "geolocation" })
      .then((p) => {
        if (p.state !== "granted") return;
        navigator.geolocation.getCurrentPosition((pos) =>
          map.setCenter({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        );
      })
      .catch(() => {});
  }, [map]);

  function nearMe() {
    if (!map || !navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        map.panTo({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function onSearchPick(place: PickedPlace) {
    setPin(place);
    map?.panTo(place);
  }

  return (
    <div className="space-y-3">
      <p className="eyebrow text-ink">
        Pin
        {!required ? <span className="ml-2 font-sans text-sm font-semibold normal-case tracking-normal text-ink-muted">optional</span> : null}
      </p>
      <input type="hidden" name="lat" value={pin?.lat ?? ""} />
      <input type="hidden" name="lng" value={pin?.lng ?? ""} />

      {state.status !== "missing-keys" ? <PlaceSearch near={center} onPick={onSearchPick} /> : null}

      <div
        className={cn(
          "relative h-64 select-none overflow-hidden border [-webkit-touch-callout:none]",
          error ? "border-pink" : "border-field-line",
        )}
        onContextMenu={(e) => e.preventDefault()}
      >
        <div ref={containerRef} className="absolute inset-0" />
        {state.status !== "ready" ? <MapFallback status={state.status} /> : null}
        {map ? (
          <button
            type="button"
            onClick={nearMe}
            aria-label="Center on me"
            className="absolute right-2 top-2 flex h-tap w-tap items-center justify-center bg-panel/95 text-ink"
          >
            <LocateFixed aria-hidden size={20} className={locating ? "animate-pulse" : undefined} />
          </button>
        ) : null}
      </div>
      <p className="text-sm text-ink-muted">Search, or press and hold on the map to drop the pin.</p>

      {pin ? (
        <div className="flex items-end gap-2">
          <div className="flex-1 space-y-2">
            <label htmlFor="placeLabel" className="eyebrow block text-ink">
              Place name
            </label>
            <input
              id="placeLabel"
              name="placeLabel"
              value={pin.label}
              maxLength={200}
              onChange={(e) => setPin({ ...pin, label: e.target.value })}
              className="block h-12 w-full border border-field-line bg-field px-4 text-ink focus:border-pink focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setPin(null)}
            aria-label="Remove pin"
            className="flex h-12 w-12 items-center justify-center border border-field-line text-ink-muted hover:text-ink"
          >
            <X aria-hidden size={20} />
          </button>
        </div>
      ) : (
        <input type="hidden" name="placeLabel" value="" />
      )}
      {error ? <p className="text-sm text-pink-soft">{error}</p> : null}
    </div>
  );
}
