// Only the CoinGecko fields the app reads.

export type CurrencyCode = 'usd' | 'inr' | 'eur'

export type CurrencyMap = Partial<Record<string, number>>

export interface MarketCoin {
  id: string
  symbol: string
  name: string
  image: string
  current_price: number | null
  market_cap: number | null
  market_cap_rank: number | null
  total_volume: number | null
  price_change_percentage_1h_in_currency?: number | null
  price_change_percentage_24h_in_currency?: number | null
  price_change_percentage_7d_in_currency?: number | null
  sparkline_in_7d?: { price: number[] } | null
  last_updated: string
}

export interface CoinDetail {
  id: string
  symbol: string
  name: string
  market_cap_rank: number | null
  image?: { thumb?: string; small?: string; large?: string }
  description?: { en?: string }
  links?: {
    homepage?: string[]
    blockchain_site?: string[]
    repos_url?: { github?: string[] }
    subreddit_url?: string | null
  }
  market_data: {
    current_price?: CurrencyMap
    market_cap?: CurrencyMap
    total_volume?: CurrencyMap
    fully_diluted_valuation?: CurrencyMap
    high_24h?: CurrencyMap
    low_24h?: CurrencyMap
    ath?: CurrencyMap
    ath_change_percentage?: CurrencyMap
    price_change_percentage_24h_in_currency?: CurrencyMap
    circulating_supply: number | null
    total_supply: number | null
    max_supply: number | null
  }
}

export interface MarketChart {
  prices: [number, number][]
}

export interface SearchCoin {
  id: string
  name: string
  symbol: string
  market_cap_rank: number | null
  thumb: string
  large?: string
}

export interface SearchResult {
  coins: SearchCoin[]
}

export interface GlobalStats {
  data: {
    total_market_cap: CurrencyMap
    total_volume: CurrencyMap
    market_cap_percentage: CurrencyMap
    market_cap_change_percentage_24h_usd: number
  }
}

// Units of each currency per 1 BTC.
export type ExchangeRates = Record<string, { value: number }>

export interface TrendingResult {
  coins: {
    item: {
      id: string
      name: string
      symbol: string
      thumb: string
      small?: string
      data?: {
        price?: number
        price_change_percentage_24h?: CurrencyMap
      }
    }
  }[]
}
