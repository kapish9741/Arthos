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

export default function CoinTable({
  coins,
  emptyMessage = 'No coins match your current filter.',
}: {
  coins: MarketCoin[]
  emptyMessage?: string
}) {
  const [sort, setSort] = useState<SortState<SortKey>>({ key: 'market_cap_rank', direction: 'asc' })
  const sorted = useMemo(() => sortCoins(coins, sort), [coins, sort])

  const changeSort = (key: SortKey) =>
    setSort((current) =>
      current.key === key
        ? { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: ASCENDING_FIRST.has(key) ? 'asc' : 'desc' },
    )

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
