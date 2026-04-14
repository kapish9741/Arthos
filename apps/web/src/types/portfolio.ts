import type { CurrencyCode } from './coingecko'

// Shapes returned by the Arthos backend (/api/portfolio, /api/watchlist).

export interface Holding {
  id: number
  coinId: string
  name: string
  symbol: string
  image: string | null
  quantity: number
  buyPrice: number
  buyCurrency: CurrencyCode
  createdAt: string
}

export type HoldingInput = Omit<Holding, 'id' | 'createdAt'>

export interface NftHolding {
  id: number
  chain: string
  contract: string
  tokenId: string
  collectionSlug: string
  name: string
  imageUrl: string | null
  buyPriceEth: number
  boughtAt: string
}
