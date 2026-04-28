import { motion } from 'framer-motion'
import { useId, useState, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { useCurrency } from '@/context/CurrencyContext'
import { useGlobalStats, useTrending } from '@/hooks/useCoins'
import type { MarketCoin } from '@/types/coingecko'
import { formatCompactCurrency, formatPercent } from '@/utils/format'
import { combinedMarketCapSeries } from '@/utils/marketCapSeries'
import { CoinBadge, Pct } from './CoinBits'
import type { CoinSort } from './CoinTable'
import { Skeleton } from './Loader'

const LIST_SIZE = 4
const EASE = [0.16, 1, 0.3, 1] as const

// Overview panels rise in one after another.
const panelMotion = (index: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay: 0.12 + index * 0.1, ease: EASE },
})
const CHART_TOP = 22
const CHART_BOTTOM = 154
const TIMEFRAMES = [
  { label: '24H', hours: 24 },
  { label: '7D', hours: Infinity },
] as const

// Combined market cap of the top 20 coins, drawn as a plain SVG line + area like the design.
function MarketCapPanel({ coins }: { coins: MarketCoin[] }) {
  const { currency } = useCurrency()
  const gradientId = useId()
  const { data } = useGlobalStats()
  const [tf, setTf] = useState<(typeof TIMEFRAMES)[number]['label']>('7D')
  const [hover, setHover] = useState<number | null>(null)

  const top = [...coins]
    .filter((c) => c.market_cap_rank != null)
    .sort((a, b) => a.market_cap_rank! - b.market_cap_rank!)
    .slice(0, 20)
  const full = combinedMarketCapSeries(top)
  const hours = TIMEFRAMES.find((t) => t.label === tf)!.hours
  const series = hours === Infinity ? full : full.slice(-hours)

  const stats = data?.data
  const delta = stats?.market_cap_change_percentage_24h_usd
  const up = series.length < 2 ? (delta ?? 0) >= 0 : series[series.length - 1].v >= series[0].v
  const line = up ? '#5eb677' : '#f8514f'
  const fillTop = up ? '#173a20' : '#3a1717'
  const fillMid = up ? '#0a150c' : '#150a0a'

  const values = series.map((p) => p.v)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1
  const step = 596 / Math.max(1, series.length - 1)
  const y = (v: number) => CHART_BOTTOM - ((v - min) / range) * (CHART_BOTTOM - CHART_TOP)
  const lineD = series.map((p, i) => `${i === 0 ? 'M' : 'L'} ${(i * step).toFixed(1)} ${y(p.v).toFixed(1)}`).join(' ')
  const areaD = `${lineD} L 596 176 L 0 176 Z`
  const last = series[series.length - 1]
  const ticks = Array.from({ length: 4 }, (_, i) => min + (range * i) / 3)

  const onMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width))
    setHover(Math.round(ratio * (series.length - 1)))
  }
  const hovered = hover != null ? series[hover] : null

  return (
    <motion.article className="j-panel j-panel-chart" {...panelMotion(0)}>
      <div className="j-chart-head">
        <div>
          <div className="j-chart-label-row">
            <span>Market Cap ({currency.toUpperCase()})</span>
            <svg
              className={(delta ?? 0) < 0 ? 'down' : undefined}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="6 15 12 9 18 15" />
            </svg>
          </div>
          <div className="j-chart-value-row">
            <div className="j-chart-value j-tabular">
              {stats ? formatCompactCurrency(stats.total_market_cap[currency], currency) : '—'}
            </div>
            {delta != null && (
              <span className={`j-chart-delta j-tabular ${delta < 0 ? 'down' : ''}`}>{formatPercent(delta)}</span>
            )}
          </div>
        </div>
        <div className="j-tf-group" role="group" aria-label="Chart timeframe">
          {TIMEFRAMES.map((t) => (
            <button
              key={t.label}
              type="button"
              className={`j-tf-btn ${tf === t.label ? 'active' : ''}`}
              onClick={() => setTf(t.label)}
              aria-pressed={tf === t.label}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="j-chart-stage" onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
        <div className={`j-chart-tooltip j-tabular ${hovered ? 'show' : ''}`}>
          {hovered &&
            `${formatCompactCurrency(hovered.v, currency)} · ${new Date(hovered.t).toLocaleString([], {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}`}
        </div>
        {series.length > 1 ? (
          <svg
            className="j-chart-svg"
            viewBox="0 0 600 176"
            preserveAspectRatio="none"
            role="img"
            aria-label={`Combined market cap of the top 20 coins over ${tf === '7D' ? '7 days' : '24 hours'}`}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={fillTop} stopOpacity="0.9" />
                <stop offset="72%" stopColor={fillMid} stopOpacity="0.45" />
                <stop offset="100%" stopColor="#020202" stopOpacity="0" />
              </linearGradient>
            </defs>
            <g stroke="#141414" strokeWidth="1">
              {[22, 66, 110, 154].map((gy) => (
                <line key={gy} x1="0" y1={gy} x2="600" y2={gy} />
              ))}
            </g>
            <path fill={`url(#${gradientId})`} d={areaD} />
            <path className="j-chart-line-path" stroke={line} d={lineD} />
            {hovered && <line x1={hover! * step} x2={hover! * step} y1="0" y2="176" stroke="#2a2a2a" strokeWidth="1" />}
            <circle cx="596" cy={y(last.v)} r="3.5" fill={up ? '#3fb950' : '#f8514f'} />
          </svg>
        ) : (
          <Skeleton style={{ height: 176 }} />
        )}
        <div className="j-chart-axis j-tabular">
          {series.length > 1 ? ticks.map((v) => <span key={v}>{formatCompactCurrency(v, currency)}</span>) : <span>&nbsp;</span>}
        </div>
      </div>
    </motion.article>
  )
}

interface MiniItem {
  id: string
  name: string
  symbol: string
  image?: string
  change: number | null | undefined
}

function MiniList({
  index,
  title,
  items,
  isPending,
  isError,
  onViewAll,
}: {
  index: number
  title: string
  items: MiniItem[]
  isPending: boolean
  isError: boolean
  onViewAll: () => void
}) {
  return (
    <motion.article className="j-panel" {...panelMotion(index)}>
      <div className="j-list-head">
        <h2 className="j-list-title">{title}</h2>
        <button type="button" className="j-view-all" onClick={onViewAll}>
          View All
        </button>
      </div>
      <div className="j-mini-list">
        {isPending ? (
          Array.from({ length: LIST_SIZE }, (_, i) => <Skeleton key={i} style={{ height: 54 }} />)
        ) : isError ? (
          <p className="j-empty-state" style={{ padding: '24px 0' }}>
            Couldn't load this list.
          </p>
        ) : (
          items.map((item) => (
            <Link key={item.id} to={`/coin/${item.id}`} className="j-mini-row">
              <span className="j-coin-id">
                <CoinBadge src={item.image} />
                <span className="j-coin-meta">
                  <span className="j-coin-name">{item.name}</span>
                  <span className="j-coin-ticker">{item.symbol.toUpperCase()}</span>
                </span>
              </span>
              <Pct value={item.change} />
            </Link>
          ))
        )}
      </div>
    </motion.article>
  )
}

interface MarketOverviewProps {
  coins: MarketCoin[]
  isPending: boolean
  isError: boolean
  onViewAll: (sort: CoinSort) => void
}

export default function MarketOverview({ coins, isPending, isError, onViewAll }: MarketOverviewProps) {
  const { currency } = useCurrency()
  const trending = useTrending()

  const trendingItems = (trending.data?.coins ?? []).slice(0, LIST_SIZE).map(({ item }) => ({
    id: item.id,
    name: item.name,
    symbol: item.symbol,
    image: item.small ?? item.thumb,
    change: item.data?.price_change_percentage_24h?.[currency] ?? null,
  }))

  // The free API has no "top gainers" endpoint, so rank the loaded top 250 by 24h change.
  const gainers = coins
    .filter((c) => c.price_change_percentage_24h_in_currency != null)
    .sort((a, b) => b.price_change_percentage_24h_in_currency! - a.price_change_percentage_24h_in_currency!)
    .slice(0, LIST_SIZE)
    .map((c) => ({
      id: c.id,
      name: c.name,
      symbol: c.symbol,
      image: c.image,
      change: c.price_change_percentage_24h_in_currency,
    }))

  return (
    <section className="j-overview-grid" aria-label="Market overview">
      <MarketCapPanel coins={coins} />
      <MiniList
        index={1}
        title="Trending"
        items={trendingItems}
        isPending={trending.isPending}
        isError={trending.isError}
    </section>
  )
}

interface MoverItem {
  id: string
  name: string
  image?: string
  price: string
  change: number | null | undefined
}

interface MoverListProps {
  title: string
  icon: IconName
  items: MoverItem[]
  isPending: boolean
  isError: boolean
  onRetry: () => unknown
  emptyText: string
}

function MoverList({ title, icon, items, isPending, isError, onRetry, emptyText }: MoverListProps) {
  return (
    <section className="card overview-card">
      <div className="card-header">
        <h2 className="card-title overview-title">
          <Icon name={icon} />
          {title}
        </h2>
      </div>
      {isPending ? (
        <div className="mover-list">
          {Array.from({ length: LIST_SIZE }, (_, i) => (
            <Skeleton key={i} style={{ height: 32 }} />
          ))}
        </div>
      ) : isError ? (
        <p className="stat-sub">
          Couldn't load this list.{' '}
          <button type="button" className="text-btn" onClick={() => onRetry()}>
            Try again
          </button>
        </p>
      ) : items.length ? (
        <ul className="mover-list">
          {items.map((item) => (
            <li key={item.id}>
              <Link to={`/coin/${item.id}`} className="mover-row">
                <span className="coin-badge" aria-hidden="true">
                  {item.image && <img src={item.image} alt="" loading="lazy" />}
                </span>
                <span className="token-name mover-name">{item.name}</span>
                <span className="mover-price">{item.price}</span>
                <span className="mover-change">
                  <PriceChange value={item.change} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="stat-sub">{emptyText}</p>
      )}
    </section>
  )
}

function TrendingCard() {
  const { currency } = useCurrency()
  const trending = useTrending()
  // Trending prices come in USD only; convert for INR/EUR.
  const needsRates = currency !== 'usd'
  const rates = useExchangeRates({ enabled: needsRates })

  const items = (trending.data?.coins ?? []).slice(0, LIST_SIZE).map(({ item }) => {
    const usd = item.data?.price
    const price = typeof usd === 'number' ? convertCurrency(usd, 'usd', currency, rates.data?.rates) : null
    return {
      id: item.id,
      name: item.name,
      image: item.small ?? item.thumb,
      price: formatPrice(price, currency),
      change: item.data?.price_change_percentage_24h?.[currency] ?? null,
    }
  })

  return (
    <MoverList
      title="Trending"
      icon="flame"
      items={items}
      isPending={trending.isPending}
      isError={trending.isError}
      onRetry={trending.refetch}
      emptyText="Nothing is trending right now."
    />
  )
}

function TopGainersCard() {
  const { currency } = useCurrency()
  const gainers = useTopGainers(LIST_SIZE)
  const items = (gainers.data ?? []).map((coin) => ({
    id: coin.id,
    name: coin.name,
    image: coin.image,
    price: formatPrice(coin.current_price, currency),
    change: coin.price_change_percentage_24h_in_currency,
  }))

  return (
    <MoverList
      title="Top Gainers"
      icon="trendingUp"
      items={items}
      isPending={gainers.isPending}
      isError={gainers.isError}
      onRetry={gainers.refetch}
      emptyText="No gainers in the top 250 right now."
    />
  )
}

export default function MarketOverview({ topCoins }: { topCoins?: MarketCoin[] }) {
  return (
    <div className="overview-grid">
      <MarketCapCard topCoins={topCoins} />
      <TrendingCard />
      <TopGainersCard />
    </div>
  )
}
