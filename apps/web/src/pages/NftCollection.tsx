import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Icon from '@/components/Icon'
import { Skeleton } from '@/components/Loader'
import ActivityTable from '@/components/nft/ActivityTable'
import GridSkeleton from '@/components/nft/GridSkeleton'
import NftCard from '@/components/nft/NftCard'
import NftErrorState from '@/components/nft/NftErrorState'
import PriceChange from '@/components/PriceChange'
import StatCard from '@/components/StatCard'
import { useCurrency } from '@/context/CurrencyContext'
import { useExchangeRates } from '@/hooks/useCoins'
import { useCollection, useCollectionNfts, useCollectionStats } from '@/hooks/useNfts'
import { useOnVisible } from '@/hooks/useOnVisible'
import { formatCompactCurrency, formatEth, formatNumber } from '@/utils/format'
import { chainLabel } from '@/utils/nft'
import { convertCurrency } from '@/utils/portfolio'

const DESCRIPTION_PREVIEW = 280

function BackLink() {
  return (
    <Link to="/nfts" className="back-link">
      <Icon name="arrowLeft" />
      NFTs
    </Link>
  )
}

function Stats({ slug }: { slug: string }) {
  const { currency } = useCurrency()
  const rates = useExchangeRates()
  const { data, isPending } = useCollectionStats(slug)
  const total = data?.total
  const day = data?.intervals.find((i) => i.interval === 'one_day')
  const isEth = !total || ['ETH', 'WETH'].includes(total.floor_price_symbol || 'ETH')
  const symbol = total?.floor_price_symbol || 'ETH'
  const fiat = (eth?: number) =>
    isEth && eth != null ? formatCompactCurrency(convertCurrency(eth, 'eth', currency, rates.data?.rates), currency) : null

  if (isPending) return <Skeleton className="card-shape" style={{ height: 96, marginBottom: 44 }} />
  if (!total) return null

  return (
    <section className="stats-grid" aria-label="Collection statistics">
      <StatCard label="Floor price" value={formatEth(total.floor_price, symbol)}>
        <span className="stat-sub">{fiat(total.floor_price)}</span>
      </StatCard>
      <StatCard label="Total volume" value={formatEth(total.volume, symbol)}>
        <span className="stat-sub">{fiat(total.volume)}</span>
      </StatCard>
      <StatCard label="24h volume" value={formatEth(day?.volume, symbol)}>
        {day && <PriceChange value={day.volume_change * 100} variant="stat" />}
      </StatCard>
      <StatCard label="Owners" value={formatNumber(total.num_owners)}>
        <span className="stat-sub">{formatNumber(total.sales)} sales</span>
      </StatCard>
    </section>
  )
}

function Items({ slug, chain }: { slug: string; chain: string }) {
  const { data, isPending, isError, error, refetch, fetchNextPage, hasNextPage, isFetchingNextPage, isFetchNextPageError } =
    useCollectionNfts(slug)
  const nfts = useMemo(() => data?.pages.flatMap((page) => page.nfts) ?? [], [data])

  const sentinelRef = useOnVisible(() => fetchNextPage(), {
    enabled: !!hasNextPage && !isFetchingNextPage && !isFetchNextPageError,
    resetKey: nfts.length,
  })

  if (isPending) return <GridSkeleton />
  if (isError && !data) return <NftErrorState error={error} onRetry={refetch} title="Couldn't load items" />
  if (!nfts.length) {
    return (
      <div className="card empty-panel">
        <p className="error-text">This collection has no items to show.</p>
      </div>
    )
  }

  return (
    <>
      <div className="nft-grid small">
        {nfts.map((nft, index) => (
          <NftCard key={`${nft.contract}:${nft.identifier}`} nft={nft} chain={chain} index={index % 24} />
        ))}
      </div>
      {isFetchingNextPage && (
        <div style={{ marginTop: 20 }}>
          <GridSkeleton count={4} />
        </div>
      )}
      <div ref={sentinelRef} className="table-footer">
        <div className="pagination-info">
          {isFetchNextPageError
            ? (error?.message ?? "Couldn't load more items.")
            : hasNextPage
              ? `Showing ${nfts.length} items — scroll for more`
              : `Showing all ${nfts.length} items`}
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
  )
}

export default function NftCollection() {
  const { slug = '' } = useParams()
  const [tab, setTab] = useState<'items' | 'activity'>('items')
  const [expanded, setExpanded] = useState(false)
  const { data: collection, isPending, isError, error, refetch } = useCollection(slug)

  if (isPending) {
    return (
      <div className="container">
        <BackLink />
        <Skeleton className="card-shape" style={{ height: 200, marginBottom: 24 }} />
        <GridSkeleton />
      </div>
    )
  }

  if (isError) {
    return (
      <div className="container">
        <BackLink />
        <NftErrorState error={error} onRetry={refetch} title="Couldn't load this collection" />
      </div>
    )
  }

  const chain = collection.contracts?.[0]?.chain ?? 'ethereum'
  const description = collection.description?.trim() ?? ''
  const long = description.length > DESCRIPTION_PREVIEW
  const links = [
    ['OpenSea', collection.opensea_url],
    ['Website', collection.project_url],
    ['X', collection.twitter_username ? `https://x.com/${collection.twitter_username}` : undefined],
    ['Discord', collection.discord_url],
  ].filter((entry): entry is [string, string] => !!entry[1] && /^https?:\/\//.test(entry[1]))

  return (
    <div className="container">
      <title>{`${collection.name} — Arthos NFTs`}</title>
      <BackLink />

      <div
        className="collection-banner"
        style={collection.banner_image_url ? { backgroundImage: `url("${collection.banner_image_url}")` } : undefined}
      />
      <div className="collection-hero">
        {collection.image_url && <img src={collection.image_url} alt="" />}
        <div>
          <h1 className="page-title">{collection.name}</h1>
          <div className="stat-value-row">
            <span className="chip">{chainLabel(chain)}</span>
            {collection.category && <span className="chip">{collection.category}</span>}
            {collection.total_supply != null && (
              <span className="stat-sub">{formatNumber(collection.total_supply)} items</span>
            )}
          </div>
        </div>
      </div>

      <Stats slug={slug} />

      {(description || links.length > 0) && (
        <section className="card" style={{ marginBottom: 44 }}>
          <h2 className="card-title">About</h2>
          {description && (
            <p className="about-text">
              {long && !expanded ? `${description.slice(0, DESCRIPTION_PREVIEW)}…` : description}
            </p>
          )}
          {long && (
            <button type="button" onClick={() => setExpanded((v) => !v)} className="text-btn" style={{ marginTop: 8 }}>
              {expanded ? 'Show less' : 'Read more'}
            </button>
          )}
          {links.length > 0 && (
            <div className="link-row">
              {links.map(([label, url]) => (
                <a key={label} href={url} target="_blank" rel="noreferrer" className="page-btn">
                  <span>{label}</span>
                  <Icon name="external" />
                </a>
              ))}
            </div>
          )}
        </section>
      )}

      <div className="nft-toolbar">
        <div className="currency-switch" role="group" aria-label="Collection view">
          {(['items', 'activity'] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setTab(value)}
              aria-pressed={tab === value}
              className={`currency-btn ${tab === value ? 'active' : ''}`}
            >
              {value === 'items' ? 'Items' : 'Activity'}
            </button>
          ))}
        </div>
      </div>

      {tab === 'items' ? <Items slug={slug} chain={chain} /> : <ActivityTable slug={slug} chain={chain} />}
    </div>
  )
}
