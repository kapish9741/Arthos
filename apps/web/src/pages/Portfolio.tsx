import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import AllocationChart from '@/components/AllocationChart'
import ErrorState from '@/components/ErrorState'
import HoldingForm from '@/components/HoldingForm'
import Icon from '@/components/Icon'
import { Skeleton } from '@/components/Loader'
import PriceChange from '@/components/PriceChange'
import StatCard from '@/components/StatCard'
import { useCurrency } from '@/context/CurrencyContext'
import { usePortfolio } from '@/context/PortfolioContext'
import { useCoinsByIds, useExchangeRates } from '@/hooks/useCoins'
import { useCollectionFloors } from '@/hooks/useNfts'
import type { Holding, HoldingInput } from '@/types/portfolio'
import { formatEth, formatNumber, formatPrice } from '@/utils/format'
import { nftHref } from '@/utils/nft'
import {
  allocationSlices,
  summarizeHolding,
  summarizeNft,
  summarizePortfolio,
} from '@/utils/portfolio'

function signed(amount: number, currency: string) {
  return `${amount >= 0 ? '+' : '−'}${formatPrice(Math.abs(amount), currency)}`
}

function ProfitLoss({ value, percent, currency }: { value: number | null; percent: number | null; currency: string }) {
  if (value == null) return <span className="pct-flat">—</span>
  return (
    <>
      <span className={value > 0 ? 'pct-gain' : value < 0 ? 'pct-loss' : 'pct-flat'}>
        {signed(value, currency)}
      </span>
      {percent != null && (
        <span className="cell-sub">
          <PriceChange value={percent} />
        </span>
      )}
    </>
  )
}

export default function Portfolio() {
  const { currency } = useCurrency()
  const {
    holdings,
    holdingsQuery,
    addHolding,
    updateHolding,
    removeHolding,
    nftHoldings,
    nftHoldingsQuery,
    removeNft,
  } = usePortfolio()
  // null = closed, 'new' = adding, otherwise the holding being edited
  const [editing, setEditing] = useState<Holding | 'new' | null>(null)

  // The navbar's "Add holding" button links here with ?add=1.
  const [searchParams, setSearchParams] = useSearchParams()
  useEffect(() => {
    if (searchParams.get('add') === '1') {
      setEditing('new')
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const markets = useCoinsByIds(holdings.map((h) => h.coinId))
  const floors = useCollectionFloors(nftHoldings.map((n) => n.collectionSlug))
  // NFTs are priced in ETH, so they always need rates; coins only when bought in another currency.
  const needsRates = nftHoldings.length > 0 || holdings.some((h) => h.buyCurrency !== currency)
  const ratesQuery = useExchangeRates({ enabled: needsRates })
  const rates = ratesQuery.data?.rates

  const coinsById = new Map(markets.data?.map((coin) => [coin.id, coin]))
  const rows = holdings.map((holding) => ({
    holding,
    coin: coinsById.get(holding.coinId),
    ...summarizeHolding(holding, coinsById.get(holding.coinId), currency, rates),
  }))
  const nftRows = nftHoldings.map((nft) => {
    const floorEth = floors.floors.get(nft.collectionSlug)
    return { nft, floorEth, ...summarizeNft(nft, floorEth, currency, rates) }
  })

  const totals = summarizePortfolio([...rows, ...nftRows])
  const slices = allocationSlices([
    ...rows.map((row) => ({ key: row.holding.coinId, name: row.holding.name, value: row.value })),
    ...nftRows.map((row) => ({ key: `nft:${row.nft.collectionSlug}`, name: row.nft.collectionSlug, value: row.value })),
  ])

  const isEmpty = holdings.length === 0 && nftHoldings.length === 0
  const listsPending = holdingsQuery.isPending || nftHoldingsQuery.isPending
  const loading =
    (holdings.length > 0 && markets.isPending) || (nftHoldings.length > 0 && (floors.isPending || ratesQuery.isPending))

  const closeForm = () => setEditing(null)
  const saveHolding = async (values: HoldingInput) => {
    if (editing === 'new') await addHolding(values)
    else if (editing) await updateHolding(editing.id, values)
    closeForm()
  }

  return (
    <div className="container">
      <title>Portfolio — Arthos</title>
      <div className="page-header">
        <div>
          <h1 className="page-title">Portfolio</h1>
          <p className="page-subtitle">Track your coins and NFTs with live value and profit/loss.</p>
        </div>
        <button type="button" onClick={() => setEditing('new')} className="btn-primary">
          <Icon name="plus" />
          <span>Add holding</span>
        </button>
      </div>

      {listsPending ? (
        <Skeleton className="card-shape" style={{ height: 320 }} />
      ) : holdingsQuery.isError ? (
        <ErrorState
          error={{ message: "Couldn't load your holdings from the server." }}
          onRetry={holdingsQuery.refetch}
          title="Couldn't load your portfolio"
        />
      ) : isEmpty ? (
        <div className="card empty-panel">
          <Icon name="wallet" />
          <h2 className="error-title">No holdings yet</h2>
          <p className="error-text">
            Add the coins you own to see their live value and profit/loss, or{' '}
            <Link to="/nfts" className="text-btn">
              browse NFTs
            </Link>
            .
          </p>
        </div>
      ) : markets.isError ? (
        <ErrorState error={markets.error} onRetry={markets.refetch} title="Couldn't load prices" />
      ) : (
        <>
          <section className="stats-grid" aria-label="Portfolio summary">
            <StatCard label="Current Value" value={loading ? '—' : formatPrice(totals.value, currency)} />
            <StatCard label="Total Invested" value={loading ? '—' : formatPrice(totals.cost, currency)} />
            <StatCard label="Total Profit / Loss" value={loading ? '—' : signed(totals.pnl, currency)}>
              {!loading && <PriceChange value={totals.pnlPercent} variant="stat" />}
            </StatCard>
            <StatCard label="24h Change (coins)" value={loading ? '—' : signed(totals.change24h, currency)}>
              {!loading && <PriceChange value={totals.change24hPercent} variant="stat" />}
            </StatCard>
          </section>
          {!totals.complete && !loading && (
            <p className="note">
              Some holdings are still loading or couldn't be converted, so totals may be incomplete.
            </p>
          )}

          <div className="portfolio-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, minWidth: 0 }}>
              {holdings.length > 0 && (
                <section className="card">
                  <h2 className="card-title">Coins</h2>
                  {markets.isPending ? (
                    <Skeleton style={{ height: 58 * Math.min(holdings.length, 6) }} />
                  ) : (
                    <div className="table-scroll">
                      <table className="market-table compact" aria-label="Your coin holdings">
                        <thead>
                          <tr>
                            <th className="col-token" scope="col">Token</th>
                            <th scope="col">Holdings</th>
                            <th scope="col">Buy Price</th>
                            <th scope="col">Price</th>
                            <th scope="col">Profit / Loss</th>
                            <th scope="col">
                              <span className="sr-only">Actions</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map(({ holding, coin, value, pnl, pnlPercent }, index) => (
                            <tr
                              key={holding.id}
                              style={{ animationDelay: `${Math.min(index * 30, 270)}ms` }}
                            >
                              <td className="col-token">
                                <Link to={`/coin/${holding.coinId}`} className="token-link">
                                  <div className="token-cell">
                                    <span className="coin-badge" aria-hidden="true">
                                      {holding.image && <img src={holding.image} alt="" />}
                                    </span>
                                    <span>
                                      <span className="token-name">{holding.name}</span>
                                      <span className="token-symbol">{holding.symbol.toUpperCase()}</span>
                                    </span>
                                  </div>
                                </Link>
                              </td>
                              <td className="col-price">
                                {formatPrice(value, currency)}
                                <span className="cell-sub">
                                  {formatNumber(holding.quantity, { compact: holding.quantity >= 1e6 })}{' '}
                                  {holding.symbol.toUpperCase()}
                                </span>
                              </td>
                              <td>{formatPrice(holding.buyPrice, holding.buyCurrency)}</td>
                              <td>{formatPrice(coin?.current_price, currency)}</td>
                              <td>
                                <ProfitLoss value={pnl} percent={pnlPercent} currency={currency} />
                              </td>
                              <td>
                                <button
                                  type="button"
                                  onClick={() => setEditing(holding)}
                                  aria-label={`Edit ${holding.name} holding`}
                                  className="icon-btn"
                                >
                                  <Icon name="pencil" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => removeHolding(holding.id)}
                                  aria-label={`Delete ${holding.name} holding`}
                                  className="icon-btn danger"
                                >
                                  <Icon name="trash" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </section>
              )}

              {nftHoldings.length > 0 && (
                <section className="card">
                  <h2 className="card-title">NFTs</h2>
                  <div className="table-scroll">
                    <table className="market-table compact" aria-label="Your NFTs">
                      <thead>
                        <tr>
                          <th className="col-token" scope="col">Item</th>
                          <th scope="col">Bought For</th>
                          <th scope="col">Floor</th>
                          <th scope="col">Profit / Loss</th>
                          <th scope="col">
                            <span className="sr-only">Actions</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {nftRows.map(({ nft, floorEth, value, pnl, pnlPercent }, index) => (
                          <tr key={nft.id} style={{ animationDelay: `${Math.min(index * 30, 270)}ms` }}>
                            <td className="col-token">
                              <Link to={nftHref(nft.chain, nft.contract, nft.tokenId)} className="token-link">
                                <div className="token-cell">
                                  <span className="coin-badge" aria-hidden="true" style={{ borderRadius: 8 }}>
                                    {nft.imageUrl && <img src={nft.imageUrl} alt="" style={{ borderRadius: 8 }} />}
                                  </span>
                                  <span>
                                    <span className="token-name">{nft.name}</span>
                                    <span className="token-symbol">{nft.collectionSlug}</span>
                                  </span>
                                </div>
                              </Link>
                            </td>
                            <td className="col-price">{formatEth(nft.buyPriceEth)}</td>
                            <td>
                              {formatEth(floorEth)}
                              <span className="cell-sub">{formatPrice(value, currency)}</span>
                            </td>
                            <td>
                              <ProfitLoss value={pnl} percent={pnlPercent} currency={currency} />
                            </td>
                            <td>
                              <button
                                type="button"
                                onClick={() => removeNft(nft.id)}
                                aria-label={`Remove ${nft.name}`}
                                className="icon-btn danger"
                              >
                                <Icon name="trash" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
            </div>
            {slices.length > 0 && <AllocationChart slices={slices} />}
          </div>
        </>
      )}

      {editing && (
        <HoldingForm
          initial={editing === 'new' ? undefined : editing}
          onSubmit={saveHolding}
          onCancel={closeForm}
        />
      )}
    </div>
  )
}
