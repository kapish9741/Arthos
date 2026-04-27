import { keepPreviousData, useQuery } from '@tanstack/react-query'
import {
  getCoin,
  getExchangeRates,
  getGlobal,
  getMarketChart,
  getMarkets,
  getTrending,
  searchCoins,
} from '@/api/coingecko'
import { useCurrency } from '@/context/CurrencyContext'

const ONE_MINUTE = 60_000

// The dashboard's table, overview chart and top gainers all come from this one request,
// which keeps the free CoinGecko API well under its rate limit.
export const TOP_MARKETS_SIZE = 250

export function useTopMarkets() {
  const { currency } = useCurrency()
  return useQuery({
    queryKey: ['markets', currency, 'top', TOP_MARKETS_SIZE],
    queryFn: () => getMarkets({ currency, perPage: TOP_MARKETS_SIZE }),
    refetchInterval: ONE_MINUTE,
    placeholderData: keepPreviousData,
  })
}

export function useCoinsByIds(ids: string[]) {
  const { currency } = useCurrency()
  const sortedIds = [...new Set(ids)].sort()
  return useQuery({
    queryKey: ['markets', currency, 'ids', sortedIds],
    queryFn: () => getMarkets({ currency, ids: sortedIds, perPage: 250 }),
    enabled: sortedIds.length > 0,
    refetchInterval: ONE_MINUTE,
    // Keep showing the old rows while the id list changes (e.g. after un-starring).
    placeholderData: keepPreviousData,
  })
}

export function useCoin(id: string) {
  return useQuery({
    queryKey: ['coin', id],
    queryFn: () => getCoin(id),
  })
}

export function useMarketChart(id: string, days: number) {
  const { currency } = useCurrency()
  return useQuery({
    queryKey: ['chart', id, currency, days],
    queryFn: () => getMarketChart(id, { currency, days }),
    placeholderData: keepPreviousData,
  })
}

export function useSearch(query: string) {
  const trimmed = query.trim()
  return useQuery({
    queryKey: ['search', trimmed.toLowerCase()],
    queryFn: () => searchCoins(trimmed),
    enabled: trimmed.length >= 2,
    staleTime: 10 * ONE_MINUTE,
  })
}

export function useGlobalStats() {
  return useQuery({
    queryKey: ['global'],
    queryFn: getGlobal,
    refetchInterval: 5 * ONE_MINUTE,
  })
}

export function useExchangeRates({ enabled = true } = {}) {
  return useQuery({
    queryKey: ['exchange-rates'],
    queryFn: getExchangeRates,
    staleTime: 10 * ONE_MINUTE,
    enabled,
  })
}

export function useTrending() {
  return useQuery({
    queryKey: ['trending'],
    queryFn: getTrending,
    staleTime: 5 * ONE_MINUTE,
    refetchInterval: 5 * ONE_MINUTE,
  })
}
