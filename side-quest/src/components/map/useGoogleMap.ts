"use client";

import { useEffect, useRef, useState } from "react";
import { DEFAULT_CENTER, readMapsConfig, STREET_ZOOM } from "@/lib/maps/config";
import { loadMapsLibrary } from "@/lib/maps/loader";
import type { LatLng } from "@/lib/geo/distance";

export type MapState =
  | { status: "missing-keys" }
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; map: google.maps.Map };

/**
 * Creates a styled Google Map (cloud styling via the map ID) in the returned
 * container. One-finger panning, no default buttons, no clickable POIs.
 */
export function useGoogleMap(initialCenter: LatLng | null, zoom = STREET_ZOOM) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<MapState>(() => (readMapsConfig() ? { status: "loading" } : { status: "missing-keys" }));
  const centerRef = useRef(initialCenter);

  useEffect(() => {
    const config = readMapsConfig();
    const el = containerRef.current;
    if (!config || !el) return;
    let cancelled = false;

    loadMapsLibrary("maps")
      .then(({ Map }) => {
        if (cancelled) return;
        const map = new Map(el, {
          mapId: config.mapId,
          center: centerRef.current ?? DEFAULT_CENTER,
          zoom,
          gestureHandling: "greedy",
          disableDefaultUI: true,
          clickableIcons: false,
          keyboardShortcuts: false,
        });
        setState({ status: "ready", map });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error" });
      });

    return () => {
      cancelled = true;
    };
  }, [zoom]);

  return { containerRef, state };
}
