import type { LatLng } from "@/lib/geo/distance";

/** Opens Google Maps directions to the pin (app on phones, web elsewhere). */
export function directionsUrl(to: LatLng): string {
  const params = new URLSearchParams({ api: "1", destination: `${to.lat},${to.lng}` });
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
