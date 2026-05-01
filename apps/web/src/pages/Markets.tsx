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

  // Pages can overlap if ranks shift between requests, so keep the first copy of each coin.
  const loaded = useMemo(() => {
    const seen = new Set<string>()
    return (data?.pages.flat() ?? []).filter((coin) => !seen.has(coin.id) && seen.add(coin.id))
  }, [data])

  const filtering = watchlistOnly || filter.trim() !== ''
  const coins = useMemo(() => {
    const term = filter.trim().toLowerCase()
    return loaded.filter((coin) => {
      if (watchlistOnly && !watchlist.includes(coin.id)) return false
      if (!term) return true
      return coin.name.toLowerCase().includes(term) || coin.symbol.toLowerCase().includes(term)
    })
  }, [loaded, filter, watchlistOnly, watchlist])

  // Load the next 20 as the end of the table nears. Paused while filtering, so a short
  // filtered list doesn't keep pulling pages (and burning the API rate limit).
  const sentinelRef = useOnVisible(() => fetchNextPage(), {
    enabled: hasNextPage && !isFetchingNextPage && !isFetchNextPageError && !filtering,
    resetKey: loaded.length,
  })

  const resultCount = watchlistOnly
    ? `${coins.length} watchlisted`
    : filter.trim()
      ? `${coins.length} matching`
      : loaded.length
        ? `Top ${loaded.length} by market cap`
        : ''

  return (
    <>
      <title>Markets — Arthos</title>
      <div className="container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Markets</h1>
            <MarketSummary />
          </div>
          {dataUpdatedAt > 0 && (
            <div className="updated-indicator" aria-live="polite">
              <span className="updated-dot" aria-hidden="true" />
              <span>Updated {timeAgo(dataUpdatedAt, now)}</span>
            </div>
          )}
        </div>

        <MarketOverview topCoins={data?.pages[0]} />

        <div className="table-toolbar">
          <div className="toolbar-left">
            <div className="filter-box">
              <Icon name="search" />
              <input
                type="search"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="filter-input"
                placeholder="Filter loaded coins..."
                aria-label="Filter coins in table"
              />
            </div>
            <button
              type="button"
              onClick={() => setWatchlistOnly((value) => !value)}
              className={`watchlist-toggle ${watchlistOnly ? 'active' : ''}`}
              aria-pressed={watchlistOnly}
            >
              <Icon name="star" />
              <span>Watchlist</span>
            </button>
          </div>
          <div className="toolbar-right">{resultCount}</div>
        </div>
      </div>

      {isPending ? (
        <TableSkeleton rows={MARKETS_PAGE_SIZE / 2} />
      ) : isError && !data ? (
        <div className="container">
          <ErrorState error={error} onRetry={refetch} title="Couldn't load prices" />
        </div>
      ) : (
        <>
          <CoinTable
            coins={coins}
            emptyMessage={
              watchlistOnly && !filter.trim()
                ? 'None of your watchlisted coins are loaded yet.'
                : 'No loaded coins match your filter.'
            }
          />
          {isFetchingNextPage && <TableSkeleton rows={3} />}
          <div className="container" ref={sentinelRef}>
            <div className="table-footer">
              <div className="pagination-info">
                {isFetchNextPageError
                  ? (error?.message ?? "Couldn't load more coins.")
                  : filtering && hasNextPage
                    ? 'Clear the filter to keep loading coins.'
                    : hasNextPage
                      ? `Showing ${loaded.length} coins — scroll for more`
                      : `Showing all ${loaded.length} coins`}
              </div>
              {isFetchNextPageError && (
                <div className="pagination-controls">
                  <button type="button" className="page-btn" onClick={() => fetchNextPage()}>
                    <Icon name="refresh" />
                    <span>Try again</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  )
}
