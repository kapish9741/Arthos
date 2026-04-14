export interface SortState<K extends string = string> {
  key: K
  direction: 'asc' | 'desc'
}

export function sortCoins<T extends object>(coins: T[], { key, direction }: SortState): T[] {
  return [...coins].sort((a, b) => {
    const x = (a as Record<string, unknown>)[key]
    const y = (b as Record<string, unknown>)[key]
    // Missing values always sink to the bottom, whatever the direction.
    if (x == null && y == null) return 0
    if (x == null) return 1
    if (y == null) return -1
    const result = typeof x === 'string' ? x.localeCompare(String(y)) : Number(x) - Number(y)
    return direction === 'asc' ? result : -result
  })
}
