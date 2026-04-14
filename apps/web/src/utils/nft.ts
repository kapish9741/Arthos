import type { CollectionEvent } from '@/types/opensea'

const CHAIN_LABELS: Record<string, string> = {
  ethereum: 'Ethereum',
  matic: 'Polygon',
  polygon: 'Polygon',
  base: 'Base',
  arbitrum: 'Arbitrum',
  optimism: 'Optimism',
  zora: 'Zora',
  blast: 'Blast',
  avalanche: 'Avalanche',
  klaytn: 'Klaytn',
  solana: 'Solana',
}

export function chainLabel(chain: string) {
  return CHAIN_LABELS[chain] ?? chain.charAt(0).toUpperCase() + chain.slice(1)
}

export function nftHref(chain: string, contract: string, tokenId: string) {
  return `/nfts/${encodeURIComponent(chain)}/${encodeURIComponent(contract)}/${encodeURIComponent(tokenId)}`
}

export function shortAddress(address?: string | null) {
  if (!address) return '—'
  return address.length > 12 ? `${address.slice(0, 6)}…${address.slice(-4)}` : address
}

// Sale payments are integer strings in the token's smallest unit (wei for ETH).
export function eventPrice(event: Pick<CollectionEvent, 'payment'>) {
  const payment = event.payment
  if (!payment?.quantity) return null
  const amount = Number(payment.quantity) / 10 ** (payment.decimals ?? 18)
  return Number.isFinite(amount) ? { amount, symbol: payment.symbol } : null
}
