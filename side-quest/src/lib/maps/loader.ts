"use client";

import { importLibrary, setOptions } from "@googlemaps/js-api-loader";
import { readMapsConfig } from "./config";

let configured = false;

/** Loads Maps JavaScript API libraries once per page. Browser only. */
export function loadMapsLibrary<K extends Parameters<typeof importLibrary>[0]>(name: K) {
  const config = readMapsConfig();
  if (!config) throw new Error("Google Maps keys are missing");
  if (!configured) {
    setOptions({ key: config.apiKey, v: "weekly" });
    configured = true;
  }
  return importLibrary(name);
}
