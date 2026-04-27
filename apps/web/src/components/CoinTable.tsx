import { useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCurrency } from '@/context/CurrencyContext'
import type { MarketCoin } from '@/types/coingecko'
import { formatCompactCurrency, formatPrice } from '@/utils/format'
import { sortCoins, type SortState } from '@/utils/sortCoins'
import { CoinBadge, Pct } from './CoinBits'
import Icon from './Icon'

type SortKey = keyof MarketCoin & string

const COLUMNS: { key: SortKey; label: string; num?: boolean }[] = [
  { key: 'market_cap_rank', label: '#' },
  { key: 'name', label: 'Token' },
  { key: 'current_price', label: 'Price', num: true },
  { key: 'price_change_percentage_1h_in_currency', label: '1h %', num: true },
  { key: 'price_change_percentage_24h_in_currency', label: '24h %', num: true },
  { key: 'price_change_percentage_7d_in_currency', label: '7d %', num: true },
  { key: 'market_cap', label: 'Market Cap', num: true },
  { key: 'total_volume', label: 'Volume (24h)', num: true },
]

const COL_WIDTHS = ['5%', '21%', '12%', '9%', '9%', '9%', '13%', '11%', '11%']
const ASCENDING_FIRST = new Set<SortKey>(['market_cap_rank', 'name'])
const PER_PAGE = 10

// 7-day sparkline: hourly prices averaged into a short trend line, green or red by direction.
function Sparkline({ prices, up }: { prices?: number[]; up: boolean }) {
  if (!prices || prices.length < 2) return null
  const buckets = 24
  const size = prices.length / buckets
  const points =
    prices.length <= buckets
      ? prices
      : Array.from({ length: buckets }, (_, i) => {
          const slice = prices.slice(Math.floor(i * size), Math.floor((i + 1) * size))
          return slice.reduce((sum, v) => sum + v, 0) / slice.length
        })
  const min = Math.min(...points)
  const range = Math.max(...points) - min || 1
  const step = 96 / (points.length - 1)
  const coords = points.map((p, i) => `${(i * step).toFixed(1)},${(26 - ((p - min) / range) * 24).toFixed(1)}`).join(' ')
  return (
    <svg className="j-sparkline-svg" viewBox="0 0 96 28" aria-hidden="true">
      <polyline
        fill="none"
        stroke={up ? '#3fb950' : '#f8514f'}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords}
      />
    </svg>
  )
}

// Page numbers with ellipses once there are many pages.
function pageItems(page: number, total: number): (number | 'gap')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const items: (number | 'gap')[] = [1]
  const start = Math.max(2, page - 1)
  const end = Math.min(total - 1, page + 1)
  if (start > 2) items.push('gap')
  for (let i = start; i <= end; i++) items.push(i)
  if (end < total - 1) items.push('gap')
  items.push(total)
  return items
}

interface CoinTableProps {
  coins: MarketCoin[]
  emptyMessage?: ReactNode
  sort?: SortState<SortKey>
  onSortChange?: (sort: SortState<SortKey>) => void
}

export type CoinSort = SortState<SortKey>

export default function CoinTable({ coins, emptyMessage = 'No coins to show.', sort: controlledSort, onSortChange }: CoinTableProps) {
  const { currency } = useCurrency()
  const navigate = useNavigate()
  const [ownSort, setOwnSort] = useState<CoinSort>({ key: 'market_cap_rank', direction: 'asc' })
  const sort = controlledSort ?? ownSort
  const [pageState, setPage] = useState({ page: 1, sort })

  // Any sort change returns to the first page.
  const page = pageState.sort === sort ? pageState.page : 1
  const sorted = useMemo(() => sortCoins(coins, sort), [coins, sort])
  const totalPages = Math.max(1, Math.ceil(sorted.length / PER_PAGE))
  const current = Math.min(page, totalPages)
  const rows = sorted.slice((current - 1) * PER_PAGE, current * PER_PAGE)

  const goTo = (next: number) => setPage({ page: next, sort })
  const changeSort = (key: SortKey) => {
    const next: CoinSort =
      sort.key === key
        ? { key, direction: sort.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: ASCENDING_FIRST.has(key) ? 'asc' : 'desc' }
    if (onSortChange) onSortChange(next)
    else setOwnSort(next)
  }

  return (
    <section className="j-table-section" aria-label="Cryptocurrency prices">
      <div className="j-table-scroll">
        <table className="j-coin-table">
          <colgroup>
            {COL_WIDTHS.map((width, i) => (
              <col key={i} style={{ width }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              {COLUMNS.map((column) => {
                const active = sort.key === column.key
                return (
                  <th
                    key={column.key}
                    className={column.num ? 'num' : undefined}
                    aria-sort={active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined}
                  >
                    <button
                      type="button"
                      onClick={() => changeSort(column.key)}
                      className={`j-sort-btn ${active ? 'active' : ''} ${active && sort.direction === 'desc' ? 'desc' : ''}`}
                    >
                      {column.label}
                      <Icon name="chevronUp" />
                    </button>
                  </th>
                )
              })}
              <th className="num">Last 7 Days</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((coin) => (
                <tr key={coin.id} onClick={() => navigate(`/coin/${coin.id}`)}>
                  <td className="j-rank-cell j-tabular">{coin.market_cap_rank ?? '—'}</td>
                  <td>
                    <a
                      href={`/coin/${coin.id}`}
                      onClick={(event) => {
                        event.preventDefault()
                        event.stopPropagation()
                        navigate(`/coin/${coin.id}`)
                      }}
                      className="j-coin-id"
                      style={{ color: 'inherit', textDecoration: 'none' }}
                    >
                      <CoinBadge src={coin.image} />
                      <span className="j-coin-meta">
                        <span className="j-coin-name">{coin.name}</span>
                        <span className="j-coin-ticker">{coin.symbol.toUpperCase()}</span>
                      </span>
                    </a>
                  </td>
                  <td className="num j-tabular">{formatPrice(coin.current_price, currency)}</td>
                  <td className="num j-tabular">
                    <Pct value={coin.price_change_percentage_1h_in_currency} />
                  </td>
                  <td className="num j-tabular">
                    <Pct value={coin.price_change_percentage_24h_in_currency} />
                  </td>
                  <td className="num j-tabular">
                    <Pct value={coin.price_change_percentage_7d_in_currency} />
                  </td>
                  <td className="num j-tabular">{formatCompactCurrency(coin.market_cap, currency)}</td>
                  <td className="num j-tabular">{formatCompactCurrency(coin.total_volume, currency)}</td>
                  <td className="num">
                    <Sparkline
                      prices={coin.sparkline_in_7d?.price}
                      up={(coin.price_change_percentage_7d_in_currency ?? 0) >= 0}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} className="j-empty-state">
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <nav className="j-pagination" aria-label="Table pagination">
          <button
            type="button"
            className="j-page-btn"
            onClick={() => goTo(current - 1)}
            disabled={current <= 1}
            aria-label="Previous page"
          >
            <Icon name="chevronLeft" />
          </button>
          {pageItems(current, totalPages).map((item, i) =>
            item === 'gap' ? (
              <button key={`gap-${i}`} type="button" className="j-page-btn" disabled aria-hidden="true">
                …
              </button>
            ) : (
              <button
                key={item}
                type="button"
                className={`j-page-btn ${item === current ? 'active' : ''}`}
                onClick={() => goTo(item)}
                aria-current={item === current ? 'page' : undefined}
              >
                {item}
              </button>
            ),
          )}
          <button
            type="button"
            className="j-page-btn"
            onClick={() => goTo(current + 1)}
            disabled={current >= totalPages}
            aria-label="Next page"
          >
            <Icon name="chevronRight" />
          </button>
        </nav>
      )}
    </section>
  )
}
