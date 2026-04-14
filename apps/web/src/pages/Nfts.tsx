import { useMemo, useState } from 'react'
import Icon from '@/components/Icon'
import CollectionCard from '@/components/nft/CollectionCard'
import GridSkeleton from '@/components/nft/GridSkeleton'
import NftErrorState from '@/components/nft/NftErrorState'
import { useCollections } from '@/hooks/useNfts'
import { useOnVisible } from '@/hooks/useOnVisible'
import type { CollectionOrder } from '@/types/opensea'

const ORDERS: { value: CollectionOrder; label: string }[] = [
  { value: 'seven_day_volume', label: 'Top' },
  { value: 'one_day_change', label: 'Trending' },
  { value: 'num_owners', label: 'Most owners' },
  { value: 'created_date', label: 'New' },
]

const CHAINS = [
  { value: '', label: 'All chains' },
  { value: 'ethereum', label: 'Ethereum' },
  { value: 'base', label: 'Base' },
  { value: 'matic', label: 'Polygon' },
  { value: 'arbitrum', label: 'Arbitrum' },
]

export default function Nfts() {
  const [orderBy, setOrderBy] = useState<CollectionOrder>('seven_day_volume')
  const [chain, setChain] = useState('')
  const [filter, setFilter] = useState('')

  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useCollections(orderBy, chain || undefined)

  const loaded = useMemo(() => {
    const seen = new Set<string>()
    return (data?.pages.flatMap((page) => page.collections) ?? []).filter(
      (c) => !seen.has(c.collection) && seen.add(c.collection),
    )
  }, [data])

  const term = filter.trim().toLowerCase()
  const collections = term
    ? loaded.filter((c) => c.name?.toLowerCase().includes(term) || c.collection.includes(term))
    : loaded

  const sentinelRef = useOnVisible(() => fetchNextPage(), {
    enabled: !!hasNextPage && !isFetchingNextPage && !isFetchNextPageError && !term,
    resetKey: loaded.length,
  })

  return (
    <div className="container">
      <title>NFT Marketplace — Arthos</title>
      <div className="page-header">
        <div>
          <h1 className="page-title">NFTs</h1>
          <p className="page-subtitle">
            Explore collections on OpenSea. Purchases are simulated and added to your portfolio.
          </p>
        </div>
      </div>

      <div className="nft-toolbar">
        <div className="toolbar-left">
          <div className="currency-switch" role="group" aria-label="Sort collections">
            {ORDERS.map((order) => (
              <button
                key={order.value}
                type="button"
                onClick={() => setOrderBy(order.value)}
                aria-pressed={orderBy === order.value}
                className={`currency-btn ${orderBy === order.value ? 'active' : ''}`}
              >
                {order.label}
              </button>
            ))}
          </div>
          <div className="currency-switch" role="group" aria-label="Chain">
            {CHAINS.map((option) => (
              <button
                key={option.value || 'all'}
                type="button"
                onClick={() => setChain(option.value)}
                aria-pressed={chain === option.value}
                className={`currency-btn ${chain === option.value ? 'active' : ''}`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <div className="filter-box">
          <Icon name="search" />
          <input
            type="search"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="filter-input"
            placeholder="Filter loaded collections..."
            aria-label="Filter collections"
          />
        </div>
      </div>

      {isPending ? (
        <GridSkeleton wide />
      ) : isError && !data ? (
        <NftErrorState error={error} onRetry={refetch} title="Couldn't load collections" />
      ) : (
        <>
          {collections.length ? (
            <div className="nft-grid">
              {collections.map((collection, index) => (
                <CollectionCard key={collection.collection} collection={collection} index={index} />
              ))}
            </div>
          ) : (
            <div className="card empty-panel">
              <p className="error-text">No loaded collections match your filter.</p>
            </div>
          )}
          {isFetchingNextPage && (
            <div style={{ marginTop: 20 }}>
              <GridSkeleton count={4} wide />
            </div>
          )}
          <div ref={sentinelRef} className="table-footer">
            <div className="pagination-info">
              {isFetchNextPageError
                ? (error?.message ?? "Couldn't load more collections.")
                : term && hasNextPage
                  ? 'Clear the filter to keep loading collections.'
                  : hasNextPage
                    ? `Showing ${loaded.length} collections — scroll for more`
                    : `Showing all ${loaded.length} collections`}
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
        </>
      )}
    </div>
  )
}
