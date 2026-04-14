import { useInfiniteQuery, useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  buyNft,
  getBestListing,
  getCollection,
  getCollectionEvents,
  getCollectionNfts,
  getCollectionStats,
  getCollections,
  getNft,
  NftApiError,
} from '@/api/nfts'
import { NFT_HOLDINGS_KEY } from '@/lib/queryKeys'
import type { CollectionOrder } from '@/types/opensea'

const ONE_MINUTE = 60_000

// A missing key or a bad request won't fix itself on retry.
const retry = (failureCount: number, error: Error) => {
  if (error instanceof NftApiError && [400, 404, 429, 503].includes(error.status)) return false
  return failureCount < 1
}

export function useCollections(orderBy: CollectionOrder, chain?: string) {
  return useInfiniteQuery({
    queryKey: ['nft', 'collections', orderBy, chain ?? 'all'],
    queryFn: ({ pageParam }) => getCollections({ orderBy, chain, next: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next || undefined,
    staleTime: 5 * ONE_MINUTE,
    retry,
  })
}

export function useCollection(slug: string) {
  return useQuery({
    queryKey: ['nft', 'collection', slug],
    queryFn: () => getCollection(slug),
    staleTime: 10 * ONE_MINUTE,
    retry,
  })
}

export function useCollectionStats(slug: string) {
  return useQuery({
    queryKey: ['nft', 'stats', slug],
    queryFn: () => getCollectionStats(slug),
    refetchInterval: 5 * ONE_MINUTE,
    retry,
  })
}

// Floor prices for several collections at once (the portfolio's NFT section).
export function useCollectionFloors(slugs: string[]) {
  const unique = [...new Set(slugs)].sort()
  return useQueries({
    queries: unique.map((slug) => ({
      queryKey: ['nft', 'stats', slug],
      queryFn: () => getCollectionStats(slug),
      refetchInterval: 5 * ONE_MINUTE,
      retry,
    })),
    combine: (results) => ({
      floors: new Map(
        unique.map((slug, i) => [slug, results[i].data?.total.floor_price ?? null] as const),
      ),
      isPending: results.some((r) => r.isPending),
    }),
  })
}

export function useCollectionNfts(slug: string) {
  return useInfiniteQuery({
    queryKey: ['nft', 'collection-nfts', slug],
    queryFn: ({ pageParam }) => getCollectionNfts(slug, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next || undefined,
    staleTime: 5 * ONE_MINUTE,
    retry,
  })
}

export function useCollectionEvents(slug: string, enabled: boolean) {
  return useQuery({
    queryKey: ['nft', 'events', slug],
    queryFn: () => getCollectionEvents(slug),
    enabled,
    refetchInterval: 2 * ONE_MINUTE,
    retry,
  })
}

export function useNft(chain: string, contract: string, tokenId: string) {
  return useQuery({
    queryKey: ['nft', 'item', chain, contract, tokenId],
    queryFn: () => getNft(chain, contract, tokenId),
    staleTime: 5 * ONE_MINUTE,
    retry,
  })
}

export function useBestListing(chain: string, contract: string, tokenId: string) {
  return useQuery({
    queryKey: ['nft', 'listing', chain, contract, tokenId],
    queryFn: () => getBestListing(chain, contract, tokenId),
    refetchInterval: ONE_MINUTE,
    retry,
  })
}

export function useBuyNft() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ chain, contract, tokenId }: { chain: string; contract: string; tokenId: string }) =>
      buyNft(chain, contract, tokenId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: NFT_HOLDINGS_KEY }),
  })
}
