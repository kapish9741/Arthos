import type { CurrencyCode } from '@/types/coingecko'

export const CURRENCIES: Record<CurrencyCode, { label: string; locale: string }> = {
  usd: { label: 'USD', locale: 'en-US' },
  inr: { label: 'INR', locale: 'en-IN' },
  eur: { label: 'EUR', locale: 'en-IE' },
}

export function isCurrencyCode(value: unknown): value is CurrencyCode {
  return typeof value === 'string' && value in CURRENCIES
}

const formatters = new Map<string, Intl.NumberFormat>()

function getFormatter(locale: string, options: Intl.NumberFormatOptions) {
  const key = `${locale}|${JSON.stringify(options)}`
  let formatter = formatters.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, options)
    formatters.set(key, formatter)
  }
  return formatter
}

function localeFor(currency: string) {
  return isCurrencyCode(currency) ? CURRENCIES[currency].locale : 'en-US'
}

function isMissing(value: number | null | undefined): value is null | undefined {
  return value === null || value === undefined || Number.isNaN(value)
}

// Small prices (e.g. meme coins) need more decimals to be meaningful.
export function formatPrice(value: number | null | undefined, currency = 'usd') {
  if (isMissing(value)) return '—'
  const abs = Math.abs(value)
  const maximumFractionDigits = abs >= 1 ? 2 : abs >= 0.01 ? 4 : 8
  return getFormatter(localeFor(currency), {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: 2,
    maximumFractionDigits,
  }).format(value)
}

export function formatCompactCurrency(value: number | null | undefined, currency = 'usd') {
  if (isMissing(value)) return '—'
  return getFormatter(localeFor(currency), {
    style: 'currency',
    currency: currency.toUpperCase(),
    notation: 'compact',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value)
}

// `value` is already a percentage (2.5 means 2.5%), as returned by CoinGecko.
export function formatPercent(value: number | null | undefined) {
  if (isMissing(value)) return '—'
  return getFormatter('en-US', {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: 'exceptZero',
  }).format(value / 100)
}

export function formatNumber(value: number | null | undefined, { compact = false } = {}) {
  if (isMissing(value)) return '—'
  return getFormatter('en-US', {
    notation: compact ? 'compact' : 'standard',
    maximumFractionDigits: compact ? 2 : 0,
  }).format(value)
}

// NFT prices are in ETH; show enough decimals for cheap mints without noise on blue chips.
export function formatEth(value: number | null | undefined, symbol = 'ETH') {
  if (isMissing(value)) return '—'
  const abs = Math.abs(value)
  const maximumFractionDigits = abs >= 100 ? 1 : abs >= 1 ? 3 : 4
  return `${getFormatter('en-US', { maximumFractionDigits }).format(value)} ${symbol}`
}
