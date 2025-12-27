import { geoCentroid } from 'd3-geo'
import type { Feature, Geometry } from 'geojson'

const flattenCoords = (coords: unknown): number[][] => {
  if (!Array.isArray(coords)) return []
  if (typeof coords[0] === 'number') return [coords as number[]]
  return (coords as unknown[]).flatMap((item) => flattenCoords(item))
}

const extractCoordinates = (geometry: Geometry | null | undefined): unknown => {
  if (!geometry) return []
  if (geometry.type === 'GeometryCollection') {
    return geometry.geometries.map((item) => extractCoordinates(item))
  }
  return geometry.coordinates
}

const bboxCenter = (feature: Feature<Geometry>): { lat: number; lon: number } => {
  const coords = flattenCoords(extractCoordinates(feature.geometry))
  if (!coords.length) return { lat: 0, lon: 0 }
  let minLon = Infinity
  let maxLon = -Infinity
  let minLat = Infinity
  let maxLat = -Infinity
  coords.forEach(([lon, lat]) => {
    if (lon < minLon) minLon = lon
    if (lon > maxLon) maxLon = lon
    if (lat < minLat) minLat = lat
    if (lat > maxLat) maxLat = lat
  })
  return {
    lon: (minLon + maxLon) / 2,
    lat: (minLat + maxLat) / 2,
  }
}

export const getFeatureCentroid = (
  feature: Feature<Geometry>,
): { lat: number; lon: number } => {
  const [lon, lat] = geoCentroid(feature)
  if (Number.isFinite(lon) && Number.isFinite(lat)) {
    return { lat, lon }
  }
  return bboxCenter(feature)
}
