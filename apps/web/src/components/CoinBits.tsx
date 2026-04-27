import { formatPercent } from '@/utils/format'

// Small pieces shared by the markets table and overview panels.

export function Pct({ value }: { value: number | null | undefined }) {
  if (value == null) return <span className="j-pct">—</span>
  const rounded = Math.round(value * 100) / 100
  return <span className={`j-pct ${rounded > 0 ? 'up' : rounded < 0 ? 'down' : ''}`}>{formatPercent(value)}</span>
}

export function CoinBadge({ src }: { src?: string | null }) {
  return <span className="j-coin-badge">{src && <img src={src} alt="" loading="lazy" />}</span>
}
