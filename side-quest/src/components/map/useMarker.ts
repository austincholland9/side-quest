"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { loadMapsLibrary } from "@/lib/maps/loader";
import type { LatLng } from "@/lib/geo/distance";

type MarkerHandle = { marker: google.maps.marker.AdvancedMarkerElement; root: Root };

/** Places a React-rendered Advanced Marker on the map at `position`. */
export function useMarker(map: google.maps.Map | null, position: LatLng | null, content: ReactNode, title?: string) {
  const handleRef = useRef<MarkerHandle | null>(null);
  const [ready, setReady] = useState(0);

  // Create one marker per map.
  useEffect(() => {
    if (!map) return;
    let cancelled = false;
    loadMapsLibrary("marker").then(({ AdvancedMarkerElement }) => {
      if (cancelled) return;
      const host = document.createElement("div");
      handleRef.current = { marker: new AdvancedMarkerElement({ content: host, gmpClickable: false }), root: createRoot(host) };
      setReady((n) => n + 1);
    });
    return () => {
      cancelled = true;
      const handle = handleRef.current;
      handleRef.current = null;
      if (handle) {
        handle.marker.map = null;
        queueMicrotask(() => handle.root.unmount());
      }
    };
  }, [map]);

  // Keep position, title and content in step with props.
  useEffect(() => {
    const handle = handleRef.current;
    if (!handle || !map) return;
    handle.marker.position = position;
    handle.marker.title = title ?? "";
    handle.marker.map = position ? map : null;
    handle.root.render(content);
  }, [ready, map, position, content, title]);
}
