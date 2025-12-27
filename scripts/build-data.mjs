import fs from 'node:fs'
import path from 'node:path'
import { geoCentroid } from 'd3-geo'

const root = process.cwd()
const countriesPath = path.join(root, 'src/data/countries.json')
const capitalsPath = path.join(root, 'src/data/capitals_raw.json')
const isoRegionsPath = path.join(root, 'src/data/iso_regions.json')

const countries = JSON.parse(fs.readFileSync(countriesPath, 'utf8'))
const capitalsRaw = JSON.parse(fs.readFileSync(capitalsPath, 'utf8'))
const isoRegions = JSON.parse(fs.readFileSync(isoRegionsPath, 'utf8'))

const normalize = (value) =>
  value
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/\bthe\b/g, '')
    .replace(/[^a-z0-9]/g, '')

const nameAliases = {
  unitedstatesofamerica: 'unitedstates',
  russianfederation: 'russia',
  syrianarabrepublic: 'syria',
  iranislamicrepublicof: 'iran',
  bolivia: 'bolivia',
  venezuelabolivarianrepublicof: 'venezuela',
  laos: 'laos',
  vietnam: 'vietnam',
  republicofkorea: 'southkorea',
  koreademocraticpeoplesrepublicof: 'northkorea',
  tanzaniaunitedrepublicof: 'tanzania',
  congo: 'congo',
  democraticrepublicofthecongo: 'democraticrepublicofthecongo',
  cote_divoire: 'cotedivoire',
  cotedivoire: 'cotedivoire',
  ivorycoast: 'cotedivoire',
  czechia: 'czechrepublic',
  unitedkingdom: 'unitedkingdomnorthernireland',
  demrepcongo: 'democraticrepublicofthecongo',
  'bahamas, the': 'bahamas',
}

const capitalByName = new Map()
for (const entry of capitalsRaw) {
  capitalByName.set(normalize(entry.country), entry.capital)
}

const flattenCoords = (coords) => {
  if (!Array.isArray(coords)) return []
  if (typeof coords[0] === 'number') return [coords]
  return coords.flatMap((item) => flattenCoords(item))
}

const bboxCenter = (feature) => {
  const coords = flattenCoords(feature.geometry?.coordinates)
  if (!coords.length) return [0, 0]
  let minLon = Infinity
  let maxLon = -Infinity
  let minLat = Infinity
  let maxLat = -Infinity
  for (const [lon, lat] of coords) {
    if (lon < minLon) minLon = lon
    if (lon > maxLon) maxLon = lon
    if (lat < minLat) minLat = lat
    if (lat > maxLat) maxLat = lat
  }
  return [(minLon + maxLon) / 2, (minLat + maxLat) / 2]
}

const safeCentroid = (feature) => {
  const [lon, lat] = geoCentroid(feature)
  if (Number.isFinite(lon) && Number.isFinite(lat)) return [lon, lat]
  return bboxCenter(feature)
}

const regionByIso2 = new Map()
for (const entry of isoRegions) {
  regionByIso2.set(entry['alpha-2'], {
    region: entry.region,
    subregion: entry['sub-region'],
  })
}

const normalizeRegion = (region, subregion) => {
  if (!region) return null
  if (region === 'Americas') {
    if (subregion === 'South America') return 'South America'
    return 'North America'
  }
  if (region === 'Oceania') return 'Oceania'
  return region
}

const capitalsOut = {}
const continentsOut = {}

for (const feature of countries.features) {
  const props = feature.properties || {}
  const iso2Raw = props['ISO3166-1-Alpha-2'] ?? props.ISO_A2
  if (!iso2Raw || iso2Raw === '-99' || iso2Raw.length !== 2) continue
  const iso2 = iso2Raw
  const name = props.ADMIN || props.NAME || props.NAME_LONG || props.name || ''
  const normalized = normalize(name)
  const aliasKey = nameAliases[normalized] || normalized
  const capital = capitalByName.get(aliasKey) || null
  const [lon, lat] = safeCentroid(feature)
  if (capital) {
    capitalsOut[iso2] = {
      name: capital,
      lat,
      lon,
    }
  }
  const directContinent = props.CONTINENT
  if (directContinent) {
    continentsOut[iso2] = directContinent
  } else {
    const regionEntry = regionByIso2.get(iso2)
    if (regionEntry) {
      const continent = normalizeRegion(regionEntry.region, regionEntry.subregion)
      if (continent) continentsOut[iso2] = continent
    }
  }
}

fs.writeFileSync(
  path.join(root, 'src/data/capitals.json'),
  JSON.stringify(capitalsOut, null, 2),
)
fs.writeFileSync(
  path.join(root, 'src/data/continents.json'),
  JSON.stringify(continentsOut, null, 2),
)

console.log(
  `Wrote ${Object.keys(capitalsOut).length} capitals and ${Object.keys(continentsOut).length} continents.`,
)
