import { isSnowSeason } from '@/utils/snowSeason'

/**
 * Whether we're in the Christmas/snow season. Evaluated on the SERVER during SSR
 * (server clock, Europe/Rome calendar) and shared with the client via useState,
 * so the visitor's device date has no effect.
 * Preview out of season with ?snow=1, force off with ?snow=0.
 */
export const useSnowSeason = () => {
  const route = useRoute()
  const inSeason = useState('snow-season', () => isSnowSeason(new Date()))
  return computed(() => {
    const q = route.query.snow
    return q === '1' || (q !== '0' && inSeason.value)
  })
}
