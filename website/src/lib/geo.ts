import type { City, CityId } from "@/lib/types";

/** Haversine distance in kilometers */
export function distanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
) {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export function nearestCity(
  userLat: number,
  userLon: number,
  cities: City[],
): CityId | null {
  const withCoords = cities.filter(
    (c) => c.latitude != null && c.longitude != null && c.is_active,
  );
  // Need at least two geo-enabled branches; otherwise "nearest" is always the only one.
  if (withCoords.length < 2) return null;

  let best = withCoords[0];
  let bestDist = Infinity;
  for (const city of withCoords) {
    const d = distanceKm(
      userLat,
      userLon,
      city.latitude as number,
      city.longitude as number,
    );
    if (d < bestDist) {
      bestDist = d;
      best = city;
    }
  }
  return best.city_id;
}
