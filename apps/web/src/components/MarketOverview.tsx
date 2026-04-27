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

function MarketCapCard({ topCoins }: { topCoins?: MarketCoin[] }) {
  const { currency } = useCurrency()
  const colors = useThemeColors()
  const { data, isPending, isError } = useGlobalStats()
  const series = combinedMarketCapSeries(topCoins ?? [])
  const up = series.length < 2 || series[series.length - 1].v >= series[0].v
  const lineColor = up ? colors.gain : colors.loss

  const stats = data?.data
  return (
    <section className="card overview-card">
      {isPending ? (
        <Skeleton style={{ height: 52 }} />
      ) : isError || !stats ? (
        <p className="stat-sub">Global stats are unavailable right now.</p>
      ) : (
        <div className="overview-figures">
          <div>
            <div className="stat-value-row">
              <span className="stat-value">
                {formatCompactCurrency(stats.total_market_cap[currency], currency)}
              </span>
              <PriceChange value={stats.market_cap_change_percentage_24h_usd} variant="stat" />
            </div>
            <span className="stat-label">Market Cap</span>
          </div>
          <div>
            <div className="stat-value-row">
              <span className="stat-value">
                {formatCompactCurrency(stats.total_volume[currency], currency)}
              </span>
            </div>
            <span className="stat-label">24h Trading Volume</span>
          </div>
        </div>
      )}

      <div className="overview-chart">
        {series.length > 1 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={series} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
              <XAxis dataKey="t" type="number" domain={['dataMin', 'dataMax']} hide />
              <YAxis
                dataKey="v"
                domain={['auto', 'auto']}
                orientation="right"
                tickFormatter={(value: number) => formatCompactCurrency(value, currency)}
                tick={{ fill: colors.muted, fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={64}
                tickCount={4}
              />
              <Tooltip content={<ChartTooltip currency={currency} />} cursor={{ stroke: colors.border }} />
              <Line
                type="monotone"
                dataKey="v"
                stroke={lineColor}
                strokeWidth={1.75}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <Skeleton style={{ height: '100%' }} />
        )}
      </div>
      <div className="overview-footnote">
        <span className="stat-label">Top {topCoins?.length || 20} coins by market cap · 7 days</span>
        {stats && (
          <span className="stat-sub">
            BTC {(stats.market_cap_percentage.btc ?? 0).toFixed(1)}% · ETH{' '}
            {(stats.market_cap_percentage.eth ?? 0).toFixed(1)}%
          </span>
        )}
      </div>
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
