interface Point {
  latitude: number
  longitude: number
}

/** Straight-line distance between two points, formatted for display ("350 m", "2.1 km"). */
export function formatDistance(a: Point, b: Point): string {
  const rad = Math.PI / 180
  const dLat = (b.latitude - a.latitude) * rad
  const dLon = (b.longitude - a.longitude) * rad
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(dLon / 2) ** 2
  const metres = 2 * 6_371_000 * Math.asin(Math.sqrt(h))
  return metres < 1000 ? `${Math.round(metres / 10) * 10} m` : `${(metres / 1000).toFixed(1)} km`
}
