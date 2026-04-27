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

function ChartTooltip({ active, payload, currency }: TooltipProps) {
  if (!active || !payload?.length) return null
  const { t, v } = payload[0].payload
  return (
    <div className="chart-tooltip">
      <span className="stat-label">
        {new Date(t).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
      </span>
      <strong>{formatCompactCurrency(v, currency)}</strong>
    </div>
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
