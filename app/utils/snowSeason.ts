/**
 * Snow season calendar: the snowfall effect turns on automatically between these dates
 * (inclusive, every year). Ranges can cross New Year. Months are 1–12.
 */
export interface SeasonRange { from: { month: number, day: number }, to: { month: number, day: number } }

export const snowSeasons: SeasonRange[] = [
  // From December 1st to Epiphany (January 6th)
  { from: { month: 12, day: 1 }, to: { month: 1, day: 6 } },
]

// Calendar is evaluated in the bar's local timezone, whatever the server's TZ is
export const SNOW_TIMEZONE = 'Europe/Rome'

const toKey = (month: number, day: number) => month * 100 + day

const monthDayIn = (date: Date, timeZone: string) => {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, month: 'numeric', day: 'numeric' }).formatToParts(date)
  const get = (t: string) => Number(parts.find(p => p.type === t)?.value)
  return { month: get('month'), day: get('day') }
}

export const isSnowSeason = (date: Date, seasons: SeasonRange[] = snowSeasons, timeZone = SNOW_TIMEZONE): boolean => {
  const { month, day } = monthDayIn(date, timeZone)
  const today = toKey(month, day)
  return seasons.some(({ from, to }) => {
    const start = toKey(from.month, from.day)
    const end = toKey(to.month, to.day)
    return start <= end
      ? today >= start && today <= end // same-year range
      : today >= start || today <= end // wraps around New Year
  })
}

/** Year of the current/upcoming Christmas (Europe/Rome): January still counts as last year's. */
export const christmasYear = (date: Date, timeZone = SNOW_TIMEZONE): number => {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: 'numeric' }).formatToParts(date)
  const get = (t: string) => Number(parts.find(p => p.type === t)?.value)
  return get('month') === 1 ? get('year') - 1 : get('year')
}
