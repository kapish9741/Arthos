import { useRef, useState } from 'react'
import CoinTable, { type CoinSort } from '@/components/CoinTable'
import ErrorState from '@/components/ErrorState'
import { TableSkeleton } from '@/components/Loader'
import MarketOverview from '@/components/MarketOverview'
import { useCurrency } from '@/context/CurrencyContext'
import { useGlobalStats, useTopMarkets } from '@/hooks/useCoins'
import { formatCompactCurrency } from '@/utils/format'

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <span>
      {label}
      <span className="j-dash-stat-val">{value}</span>
    </span>
  )
}

export default function Markets() {
  const { currency } = useCurrency()
  const global = useGlobalStats()
  const markets = useTopMarkets()
  const [sort, setSort] = useState<CoinSort>({ key: 'market_cap_rank', direction: 'asc' })
  const tableRef = useRef<HTMLDivElement>(null)

  const stats = global.data?.data
  const coins = markets.data ?? []

  const viewAll = (next: CoinSort) => {
    setSort(next)
    tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="j-container">
      <title>Crypto Markets — Arthos</title>
      <div className="j-dash-header">
        <div className="j-dash-title-group">
          <h1 className="j-dash-title">Crypto Markets</h1>
          <span className="j-live-badge">
            <span className="j-live-dot" aria-hidden="true" />
            Live
          </span>
        </div>
        {stats && (
          <div className="j-dash-stats j-tabular">
            <Stat label="24h Vol" value={formatCompactCurrency(stats.total_volume[currency], currency)} />
            <Stat label="BTC Dom" value={`${(stats.market_cap_percentage.btc ?? 0).toFixed(1)}%`} />
            <Stat label="ETH Dom" value={`${(stats.market_cap_percentage.eth ?? 0).toFixed(1)}%`} />
          </div>
        )}
      </div>

      <MarketOverview coins={coins} isPending={markets.isPending} isError={markets.isError} onViewAll={viewAll} />

      <div ref={tableRef} style={{ scrollMarginTop: 16 }}>
        {markets.isPending ? (
          <TableSkeleton rows={10} />
        ) : markets.isError && !markets.data ? (
          <ErrorState error={markets.error} onRetry={markets.refetch} title="Couldn't load prices" />
        ) : (
          <CoinTable coins={coins} sort={sort} onSortChange={setSort} />
        )}
      </div>
    </div>
  )
}
