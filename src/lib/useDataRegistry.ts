import { useMemo } from 'react'
import { buildDataRegistry } from './dataRegistry'

export const useDataRegistry = () =>
  useMemo(() => {
    try {
      const data = buildDataRegistry()
      return { data, error: null, loading: false }
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'Unknown data error.',
        loading: false,
      }
    }
  }, [])
