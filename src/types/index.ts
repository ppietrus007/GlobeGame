import type { Feature, Geometry } from 'geojson'

export type Capital = {
  name: string
  lat: number
  lon: number
}

export type CountryFeatureProps = {
  name?: string
  NAME?: string
  ADMIN?: string
  NAME_LONG?: string
  CONTINENT?: string
  ISO_A2?: string
  ISO_A3?: string
  'ISO3166-1-Alpha-2'?: string
  'ISO3166-1-Alpha-3'?: string
  iso2?: string
}

export type CountryFeature = Feature<Geometry, CountryFeatureProps>

export type Country = {
  iso2: string
  iso3: string
  name: string
  continent: string | null
  capital: Capital | null
  centroid: { lat: number; lon: number }
  feature: CountryFeature
}

export type DataBundle = {
  countries: Country[]
  countriesByIso: Record<string, Country>
  continents: string[]
  neighbors: Record<string, string[]>
  similarNames: Record<string, string[]>
}

export type Mode = 'home' | 'browse' | 'label-quiz' | 'find'
