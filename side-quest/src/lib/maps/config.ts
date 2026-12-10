/** Public Google Maps settings. The key is restricted by referrer in Google Cloud. */
export function readMapsConfig(): { apiKey: string; mapId: string } | null {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const mapId = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID;
  if (!apiKey || !mapId) return null;
  return { apiKey, mapId };
}

/** Where the map opens when we don't know where you are: Lower Manhattan. */
export const DEFAULT_CENTER = { lat: 40.7306, lng: -74.0027 } as const;

/** Street level, where the styled map looks most like the game map. */
export const STREET_ZOOM = 17;
