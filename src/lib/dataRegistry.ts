import type { FeatureCollection } from 'geojson'
import countriesGeo from '../data/countries.json'
import capitalsData from '../data/capitals.json'
import continentsData from '../data/continents.json'
import neighborsData from '../data/neighbors.json'
import similarNamesData from '../data/similar_names.json'
import type { Capital, Country, CountryFeature, DataBundle } from '../types'
import { getFeatureCentroid } from './geo'

const expect = (condition: boolean, message: string) => {
  if (!condition) {
    throw new Error(message)
  }
}

export const buildDataRegistry = (): DataBundle => {
  const geo = countriesGeo as unknown as FeatureCollection
  expect(Array.isArray(geo.features) && geo.features.length > 0, 'Missing country geometry data.')

  const capitals = capitalsData as Record<string, Capital>
  const continents = continentsData as Record<string, string>
  const neighbors = neighborsData as Record<string, string[]>
  const similarNames = similarNamesData as Record<string, string[]>

  const countries: Country[] = geo.features
    .map((feature) => {
      const props = (feature.properties || {}) as CountryFeature['properties']
      const iso2Raw = props['ISO3166-1-Alpha-2'] ?? props.ISO_A2
      const iso2 = iso2Raw && iso2Raw !== '-99' && iso2Raw.length === 2 ? iso2Raw : null
      const iso3 =
        props['ISO3166-1-Alpha-3'] ?? props.ISO_A3 ?? (iso2 ? iso2 : undefined)
      const name =
        props.ADMIN ?? props.NAME ?? props.NAME_LONG ?? props.name ?? 'Unknown'
      if (!iso2) return null
      const capital = capitals[iso2] ?? null
      const continent = props.CONTINENT ?? continents[iso2] ?? null
      const centroid = getFeatureCentroid(feature)

      const enrichedFeature = {
        ...feature,
        properties: {
          ...props,
          iso2,
        },
      } as CountryFeature

      return {
        iso2,
        iso3: iso3 ?? iso2,
        name,
        continent,
        capital,
        centroid,
        feature: enrichedFeature,
      }
    })
    .filter(Boolean) as Country[]

  expect(countries.length > 0, 'No valid countries found in geometry data.')

  const countriesByIso: Record<string, Country> = {}
  countries.forEach((country) => {
    countriesByIso[country.iso2] = country
  })

  const continentsList = Array.from(
    new Set(
      countries
        .map((country) => country.continent)
        .filter((value): value is string => Boolean(value)),
    ),
  ).sort((a, b) => a.localeCompare(b))

  return {
    countries,
    countriesByIso,
    continents: continentsList,
    neighbors,
    similarNames,
  }
}
