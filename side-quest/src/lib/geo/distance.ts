export type LatLng = { lat: number; lng: number };

const EARTH_RADIUS_MILES = 3958.7613;
const FEET_PER_MILE = 5280;

/** Straight-line (great-circle) distance in miles. Calculated on the device, never stored. */
export function distanceMiles(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** "450 ft" under a tenth of a mile, "0.69 mi" under 10, "12 mi" beyond. */
export function formatDistance(miles: number): string {
  if (!Number.isFinite(miles) || miles < 0) return "";
  if (miles < 0.1) {
    const feet = Math.max(10, Math.round((miles * FEET_PER_MILE) / 10) * 10);
    return `${feet} ft`;
  }
  if (miles < 10) return `${miles.toFixed(2)} mi`;
  return `${Math.round(miles).toLocaleString("en-US")} mi`;
}
