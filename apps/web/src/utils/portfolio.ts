import type { ExchangeRates } from '@/types/coingecko'
import type { Holding, NftHolding } from '@/types/portfolio'

// `rates` is CoinGecko's /exchange_rates map: units of each currency per 1 BTC.
// It includes 'eth', so NFT prices convert the same way as fiat.
export function convertCurrency(
  amount: number,
  from: string,
  to: string,
  rates?: ExchangeRates,
): number | null {
  if (from === to) return amount
  const fromRate = rates?.[from]?.value
  const toRate = rates?.[to]?.value
  if (!fromRate || !toRate) return null
  return (amount * toRate) / fromRate
}

export interface HoldingSummary {
  value: number | null
  cost: number | null
  pnl: number | null
  pnlPercent: number | null
  change24h: number | null
}

interface PricedCoin {
  current_price?: number | null
  price_change_percentage_24h_in_currency?: number | null
}

// Values are in the display `currency`; null means it can't be computed yet
// (price or exchange rate still loading).
export function summarizeHolding(
  holding: Pick<Holding, 'quantity' | 'buyPrice' | 'buyCurrency'>,
  coin: PricedCoin | undefined,
  currency: string,
  rates?: ExchangeRates,
): HoldingSummary {
  const { quantity, buyPrice, buyCurrency } = holding
  const price = coin?.current_price
  const changePercent = coin?.price_change_percentage_24h_in_currency

  const value = price == null ? null : quantity * price
  const unitCost = convertCurrency(buyPrice, buyCurrency, currency, rates)
  const cost = unitCost == null ? null : quantity * unitCost
  const pnl = value == null || cost == null ? null : value - cost
  const pnlPercent = pnl == null || cost === 0 || cost == null ? null : (pnl / cost) * 100
  const change24h =
    value == null || changePercent == null ? null : value - value / (1 + changePercent / 100)

  return { value, cost, pnl, pnlPercent, change24h }
}

// An NFT is valued at its collection's current floor. Both cost and value are in ETH
// first and converted at today's rate, so P/L reflects the NFT, not ETH's price swings.
export function summarizeNft(
  nft: Pick<NftHolding, 'buyPriceEth'>,
  floorEth: number | null | undefined,
  currency: string,
  rates?: ExchangeRates,
): HoldingSummary {
  const value = floorEth == null ? null : convertCurrency(floorEth, 'eth', currency, rates)
  const cost = convertCurrency(nft.buyPriceEth, 'eth', currency, rates)
  const pnl = value == null || cost == null ? null : value - cost
  const pnlPercent = pnl == null || !cost ? null : (pnl / cost) * 100
  return { value, cost, pnl, pnlPercent, change24h: value == null ? null : 0 }
}

export function summarizePortfolio(rows: Pick<HoldingSummary, 'value' | 'cost' | 'change24h'>[]) {
  let value = 0
  let cost = 0
  let change24h = 0
  let complete = true

  for (const row of rows) {
    if (row.value == null || row.cost == null) {
      complete = false
      continue
    }
    value += row.value
    cost += row.cost
    change24h += row.change24h ?? 0
  }

  const pnl = value - cost
  const previousValue = value - change24h
  return {
    value,
    cost,
    pnl,
    pnlPercent: cost > 0 ? (pnl / cost) * 100 : null,
    change24h,
    change24hPercent: previousValue > 0 ? (change24h / previousValue) * 100 : null,
    complete,
  }
}

export interface AllocationRow {
  key: string
  name: string
  value: number | null
}

export interface AllocationSlice {
  id: string
  name: string
  value: number
  percent: number
}

// Groups rows with the same key and folds the tail into "Other".
export function allocationSlices(rows: AllocationRow[], maxSlices = 6): AllocationSlice[] {
  const byKey = new Map<string, { id: string; name: string; value: number }>()
  for (const row of rows) {
    if (!row.value) continue
    const existing = byKey.get(row.key)
    if (existing) existing.value += row.value
    else byKey.set(row.key, { id: row.key, name: row.name, value: row.value })
  }

  const sorted = [...byKey.values()].sort((a, b) => b.value - a.value)
  const total = sorted.reduce((sum, slice) => sum + slice.value, 0)
  if (!total) return []

  const slices = sorted.slice(0, maxSlices)
  const rest = sorted.slice(maxSlices)
  if (rest.length) {
    slices.push({ id: 'other', name: 'Other', value: rest.reduce((sum, s) => sum + s.value, 0) })
  }
  return slices.map((slice) => ({ ...slice, percent: (slice.value / total) * 100 }))
}
