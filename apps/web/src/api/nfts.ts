import axios from 'axios'
import api from '@/lib/api'
import type { NftHolding } from '@/types/portfolio'
import type {
  BestListing,
  Collection,
  CollectionList,
  CollectionOrder,
  CollectionStats,
  EventList,
  Nft,
  NftList,
} from '@/types/opensea'

// All OpenSea traffic goes through the Arthos backend, which holds the API key.

export class NftApiError extends Error {
  status: number
  code?: string

  constructor(message: string, status: number, code?: string) {
    super(message)
    this.name = 'NftApiError'
    this.status = status
    this.code = code
  }
}

async function get<T>(path: string, params?: Record<string, string | number | undefined>): Promise<T> {
  try {
    return (await api.get<T>(`/nfts${path}`, { params })).data
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      const { status, data } = error.response
      throw new NftApiError(data?.error ?? `Request failed (${status})`, status, data?.code)
    }
    throw new NftApiError("Couldn't reach the Arthos server.", 0)
  }
}

const slugPath = (slug: string) => `/collections/${encodeURIComponent(slug)}`
const nftPath = (chain: string, contract: string, tokenId: string) =>
  `/nft/${encodeURIComponent(chain)}/${encodeURIComponent(contract)}/${encodeURIComponent(tokenId)}`

export function getCollections({ chain, orderBy, next }: { chain?: string; orderBy: CollectionOrder; next?: string }) {
  return get<CollectionList>('/collections', { chain, order_by: orderBy, next, limit: 24 })
}

export function getCollection(slug: string) {
  return get<Collection>(slugPath(slug))
}

export function getCollectionStats(slug: string) {
  return get<CollectionStats>(`${slugPath(slug)}/stats`)
}

export function getCollectionNfts(slug: string, next?: string) {
  return get<NftList>(`${slugPath(slug)}/nfts`, { next, limit: 24 })
}

export function getCollectionEvents(slug: string) {
  return get<EventList>(`${slugPath(slug)}/events`, { event_type: 'sale', limit: 20 })
}

export async function getNft(chain: string, contract: string, tokenId: string) {
  return (await get<{ nft: Nft }>(nftPath(chain, contract, tokenId))).nft
}

export function getBestListing(chain: string, contract: string, tokenId: string) {
  return get<BestListing>(`${nftPath(chain, contract, tokenId)}/listing`)
}

export async function buyNft(chain: string, contract: string, tokenId: string) {
  return (await api.post<NftHolding>('/nfts/buy', { chain, contract, tokenId })).data
}
