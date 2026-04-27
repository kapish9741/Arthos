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
    <div className="table-bleed">
      <table className="market-table" aria-label="Cryptocurrencies by market cap">
        <thead>
          <tr>
            <th className="col-star" scope="col" aria-label="Watchlist" />
            {COLUMNS.map((column) => {
              const active = sort.key === column.key
              return (
                <th
                  key={column.key}
                  scope="col"
                  className={column.className}
                  aria-sort={
                    active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined
                  }
                >
                  <button
                    type="button"
                    onClick={() => changeSort(column.key)}
                    className={`sort-btn ${active ? 'active' : ''}`}
                  >
                    {column.label}{' '}
                    <span className="sort-arrow">
                      {active ? (sort.direction === 'asc' ? '↑' : '↓') : '↕'}
                    </span>
                  </button>
                </th>
              )
            })}
            <th className="col-spark" scope="col">
              Last 7 Days
            </th>
          </tr>
        </thead>
        <tbody>
          {sorted.length ? (
            sorted.map((coin, index) => <CoinRow key={coin.id} coin={coin} index={index} />)
          ) : (
            <tr>
              <td colSpan={10} className="empty-state">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
