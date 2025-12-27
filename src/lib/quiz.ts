import type { DataBundle } from '../types'

const shuffle = <T,>(list: T[]): T[] => {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export const pickNextCountry = (enabled: string[], recent: string[]): string => {
  const candidates = enabled.filter((iso) => !recent.includes(iso))
  const pool = candidates.length ? candidates : enabled
  return pool[Math.floor(Math.random() * pool.length)]
}

export const generateOptions = (
  targetIso: string,
  enabledSet: string[],
  data: DataBundle,
): string[] => {
  const options = new Set<string>([targetIso])
  const enabledLookup = new Set(enabledSet)

  const addCandidates = (candidates: string[]) => {
    for (const iso of shuffle(candidates)) {
      if (options.size >= 4) break
      if (enabledLookup.has(iso)) {
        options.add(iso)
      }
    }
  }

  const neighbors = data.neighbors[targetIso] ?? []
  addCandidates(neighbors)

  const similar = data.similarNames[targetIso] ?? []
  addCandidates(similar)

  if (options.size < 4) {
    const targetContinent = data.countriesByIso[targetIso]?.continent
    if (targetContinent) {
      const sameContinent = enabledSet.filter((iso) => {
        if (iso === targetIso) return false
        return data.countriesByIso[iso]?.continent === targetContinent
      })
      addCandidates(sameContinent)
    }
  }

  if (options.size < 4) {
    const remaining = enabledSet.filter((iso) => iso !== targetIso)
    addCandidates(remaining)
  }

  return shuffle(Array.from(options)).slice(0, 4)
}
