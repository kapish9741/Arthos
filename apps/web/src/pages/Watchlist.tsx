import { Link } from 'react-router-dom'
import CoinTable from '@/components/CoinTable'
import ErrorState from '@/components/ErrorState'
import Icon from '@/components/Icon'
import { TableSkeleton } from '@/components/Loader'
import { usePortfolio } from '@/context/PortfolioContext'
import { useCoinsByIds } from '@/hooks/useCoins'

export default function Watchlist() {
  const { watchlist } = usePortfolio()
  const { data, isPending, isError, error, refetch } = useCoinsByIds(watchlist)
  // Filter locally so un-starred coins disappear immediately, before the refetch lands.
  const coins = data?.filter((coin) => watchlist.includes(coin.id)) ?? []

  return (
    <>
      <title>Watchlist — Arthos</title>
      <div className="container">
        <div className="page-header">
          <div>
            <h1 className="page-title">Watchlist</h1>
            <p className="page-subtitle">Coins you've starred, saved to your account.</p>
          </div>
          {watchlist.length > 0 && (
            <div className="toolbar-right">{watchlist.length} watchlisted</div>
          )}
        </div>

        {watchlist.length === 0 && (
          <div className="card empty-panel">
            <Icon name="star" />
            <h2 className="error-title">Your watchlist is empty</h2>
            <p className="error-text">
              Star any coin on the{' '}
              <Link to="/markets" className="text-btn">
                Markets
              </Link>{' '}
              page to track it here.
            </p>
          </div>
        )}
      </div>

      {watchlist.length > 0 &&
        (isPending ? (
          <TableSkeleton rows={Math.min(watchlist.length, 10)} />
        ) : isError ? (
          <div className="container">
            <ErrorState error={error} onRetry={refetch} title="Couldn't load your watchlist" />
          </div>
        ) : (
          <CoinTable coins={coins} />
        ))}
    </>
  )
}
