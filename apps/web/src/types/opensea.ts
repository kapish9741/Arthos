// Only the OpenSea API v2 fields the app reads.

export interface Collection {
  collection: string // slug
  name: string
  description?: string
  image_url?: string
  banner_image_url?: string
  category?: string
  opensea_url?: string
  project_url?: string
  twitter_username?: string
  discord_url?: string
  total_supply?: number
  created_date?: string
  contracts?: { address: string; chain: string }[]
}

export interface CollectionList {
  collections: Collection[]
  next?: string
}

export interface CollectionStats {
  total: {
    volume: number
    sales: number
    num_owners: number
    market_cap: number
    floor_price: number
    floor_price_symbol: string
    average_price: number
  }
  intervals: {
    interval: 'one_day' | 'seven_day' | 'thirty_day'
    volume: number
    volume_change: number
    sales: number
  }[]
}

export interface NftSummary {
  identifier: string
  collection: string
  contract: string
  name: string | null
  image_url: string | null
  display_image_url?: string | null
  opensea_url?: string
}

export interface NftList {
  nfts: NftSummary[]
  next?: string
}

export interface NftTrait {
  trait_type: string
  value: string | number
  display_type?: string | null
}

export interface Nft extends NftSummary {
  description?: string | null
  token_standard?: string
  traits?: NftTrait[] | null
  owners?: { address: string; quantity: number }[] | null
  creator?: string | null
  rarity?: { rank?: number | null } | null
  is_suspicious?: boolean
}

export interface ListingPrice {
  amount: number
  currency: string
}

export interface BestListing {
  listing: unknown
  price: ListingPrice | null
}

export interface CollectionEvent {
  event_type: string
  event_timestamp: number
  seller?: string
  buyer?: string
  from_address?: string
  to_address?: string
  payment?: { quantity: string; decimals: number; symbol: string } | null
  nft?: NftSummary | null
  transaction?: string
  chain?: string
}

export interface EventList {
  asset_events: CollectionEvent[]
  next?: string
}

export type CollectionOrder = 'seven_day_volume' | 'one_day_change' | 'num_owners' | 'created_date'
