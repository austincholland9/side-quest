"use client";

import { useCallback, useEffect, useState } from "react";
import type { LatLng } from "@/lib/geo/distance";

export type LocationState =
  | { status: "unknown" } // haven't asked yet
  | { status: "locating" }
  | { status: "on"; position: LatLng }
  | { status: "off" }; // denied or unavailable

/**
 * The phone's location, for distance only. Never sent to the server.
 * Watches automatically if permission was already given; otherwise waits
 * for `request()` from a button tap.
 */
export function useLocation() {
  const [state, setState] = useState<LocationState>({ status: "unknown" });
  const [watching, setWatching] = useState(false);

  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      queueMicrotask(() => setState({ status: "off" }));
      return;
    }
    navigator.permissions
      ?.query({ name: "geolocation" })
      .then((p) => {
        if (p.state === "granted") setWatching(true);
        if (p.state === "denied") setState({ status: "off" });
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!watching) return;
    const id = navigator.geolocation.watchPosition(
      (pos) => setState({ status: "on", position: { lat: pos.coords.latitude, lng: pos.coords.longitude } }),
      () => setState({ status: "off" }),
      { enableHighAccuracy: true, maximumAge: 15000, timeout: 20000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [watching]);

  const request = useCallback(() => {
    setState({ status: "locating" });
    setWatching(true);
  }, []);

  return { location: state, request };
}
