import { Link } from 'react-router-dom'
import { useCollectionEvents } from '@/hooks/useNfts'
import { eventPrice, nftHref, shortAddress } from '@/utils/nft'
import { formatEth } from '@/utils/format'
import { Skeleton } from '../Loader'
import NftErrorState from './NftErrorState'

function timeAgo(seconds: number) {
  const minutes = Math.max(0, Math.floor((Date.now() / 1000 - seconds) / 60))
  if (minutes < 60) return `${minutes}m ago`
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}h ago`
  return `${Math.floor(minutes / (60 * 24))}d ago`
}

// Recent sales in a collection.
export default function ActivityTable({ slug, chain }: { slug: string; chain: string }) {
  const { data, isPending, isError, error, refetch } = useCollectionEvents(slug, true)

  if (isPending) return <Skeleton className="card-shape" style={{ height: 320 }} />
  if (isError) return <NftErrorState error={error} onRetry={refetch} title="Couldn't load activity" />

  const events = data.asset_events ?? []
  if (!events.length) {
    return (
      <div className="card empty-panel">
        <p className="error-text">No recent sales in this collection.</p>
      </div>
    )
  }

  return (
    <div className="card">
      <div className="table-scroll">
        <table className="market-table compact" aria-label="Recent sales">
          <thead>
            <tr>
              <th className="col-token" scope="col">Item</th>
              <th scope="col">Price</th>
              <th scope="col">From</th>
              <th scope="col">To</th>
              <th scope="col">Time</th>
            </tr>
          </thead>
          <tbody>
            {events.map((event, index) => {
              const price = eventPrice(event)
              return (
                <tr
                  key={`${event.transaction ?? index}-${event.nft?.identifier ?? index}`}
                  style={{ animationDelay: `${Math.min(index * 30, 270)}ms` }}
                >
                  <td className="col-token">
                    {event.nft ? (
                      <Link to={nftHref(chain, event.nft.contract, event.nft.identifier)} className="token-link">
                        <div className="token-cell">
                          <span className="coin-badge" aria-hidden="true">
                            {(event.nft.display_image_url || event.nft.image_url) && (
                              <img src={event.nft.display_image_url || event.nft.image_url || ''} alt="" loading="lazy" />
                            )}
                          </span>
                          <span className="token-name">{event.nft.name || `#${event.nft.identifier}`}</span>
                        </div>
                      </Link>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="col-price">{price ? formatEth(price.amount, price.symbol) : '—'}</td>
                  <td className="mono">{shortAddress(event.seller ?? event.from_address)}</td>
                  <td className="mono">{shortAddress(event.buyer ?? event.to_address)}</td>
                  <td>{timeAgo(event.event_timestamp)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
