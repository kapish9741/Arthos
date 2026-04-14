import { createContext, useContext, type ReactNode } from 'react'
import { useMutation, useQuery, useQueryClient, type QueryKey, type UseQueryResult } from '@tanstack/react-query'
import { portfolioApi, watchlistApi } from '@/lib/api'
import { HOLDINGS_KEY, NFT_HOLDINGS_KEY, WATCHLIST_KEY } from '@/lib/queryKeys'
import type { Holding, HoldingInput, NftHolding } from '@/types/portfolio'


interface PortfolioContextValue {
  watchlist: string[]
  isWatched: (coinId: string) => boolean
  toggleWatch: (coinId: string) => void
  holdings: Holding[]
  holdingsQuery: UseQueryResult<Holding[]>
  addHolding: (holding: HoldingInput) => Promise<Holding>
  updateHolding: (id: number, holding: HoldingInput) => Promise<Holding>
  removeHolding: (id: number) => void
  nftHoldings: NftHolding[]
  nftHoldingsQuery: UseQueryResult<NftHolding[]>
  removeNft: (id: number) => void
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null)

// Applies `update` to a cached list right away and rolls it back if the request fails.
function useOptimisticList<T, V>(key: QueryKey, request: (vars: V) => Promise<unknown>, update: (list: T[], vars: V) => T[]) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: request,
    onMutate: async (vars: V) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<T[]>(key)
      queryClient.setQueryData<T[]>(key, (list = []) => update(list, vars))
      return { previous }
    },
    onError: (_error, _vars, context) => {
      if (context) queryClient.setQueryData(key, context.previous)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  })
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()

  const watchlistQuery = useQuery({ queryKey: WATCHLIST_KEY, queryFn: watchlistApi.list })
  const holdingsQuery = useQuery({ queryKey: HOLDINGS_KEY, queryFn: portfolioApi.holdings })
  const nftHoldingsQuery = useQuery({ queryKey: NFT_HOLDINGS_KEY, queryFn: portfolioApi.nfts })

  const watchlist = watchlistQuery.data ?? []
  const isWatched = (coinId: string) => watchlist.includes(coinId)

  const toggleWatchMutation = useOptimisticList<string, { coinId: string; watched: boolean }>(
    WATCHLIST_KEY,
    ({ coinId, watched }) => (watched ? watchlistApi.remove(coinId) : watchlistApi.add(coinId)),
    (ids, { coinId, watched }) => (watched ? ids.filter((id) => id !== coinId) : [...ids, coinId]),
  )

  const removeHoldingMutation = useOptimisticList<Holding, number>(
    HOLDINGS_KEY,
    portfolioApi.removeHolding,
    (list, id) => list.filter((h) => h.id !== id),
  )

  const removeNftMutation = useOptimisticList<NftHolding, number>(
    NFT_HOLDINGS_KEY,
    portfolioApi.removeNft,
    (list, id) => list.filter((n) => n.id !== id),
  )

  // Adding and editing wait for the server so the form can show validation errors.
  const addHolding = async (input: HoldingInput) => {
    const holding = await portfolioApi.addHolding(input)
    queryClient.setQueryData<Holding[]>(HOLDINGS_KEY, (list = []) => [...list, holding])
    return holding
  }

  const updateHolding = async (id: number, input: HoldingInput) => {
    const holding = await portfolioApi.updateHolding(id, input)
    queryClient.setQueryData<Holding[]>(HOLDINGS_KEY, (list = []) =>
      list.map((h) => (h.id === id ? holding : h)),
    )
    return holding
  }

  return (
    <PortfolioContext.Provider
      value={{
        watchlist,
        isWatched,
        toggleWatch: (coinId) => toggleWatchMutation.mutate({ coinId, watched: isWatched(coinId) }),
        holdings: holdingsQuery.data ?? [],
        holdingsQuery,
        addHolding,
        updateHolding,
        removeHolding: (id) => removeHoldingMutation.mutate(id),
        nftHoldings: nftHoldingsQuery.data ?? [],
        nftHoldingsQuery,
        removeNft: (id) => removeNftMutation.mutate(id),
      }}
    >
      {children}
    </PortfolioContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePortfolio() {
  const context = useContext(PortfolioContext)
  if (!context) throw new Error('usePortfolio must be used inside PortfolioProvider')
  return context
}
