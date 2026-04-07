import { NftApiError } from '@/api/nfts'
import ErrorState from '../ErrorState'
import Icon from '../Icon'

// Explains how to finish setup when the backend has no OpenSea key yet,
// and falls back to the normal error state for anything else.
export default function NftErrorState({
  error,
  onRetry,
  title = "Couldn't load NFT data",
}: {
  error: Error | null
  onRetry?: () => unknown
  title?: string
}) {
  if (error instanceof NftApiError && error.code === 'OPENSEA_KEY_MISSING') {
    return (
      <div className="card empty-panel">
        <Icon name="image" />
        <h2 className="error-title">NFT marketplace needs an OpenSea API key</h2>
        <p className="error-text">The backend proxies OpenSea's API, which requires a free key.</p>
        <ol className="setup-steps">
          <li>
            Request a key at{' '}
            <a href="https://docs.opensea.io/reference/api-keys" target="_blank" rel="noreferrer" className="text-btn">
              docs.opensea.io
            </a>
            .
          </li>
          <li>
            Add it to <code>Backend/.env</code> as <code>OPENSEA_API_KEY=your-key</code>.
          </li>
          <li>Restart the backend and reload this page.</li>
        </ol>
      </div>
    )
  }
  return <ErrorState error={error} onRetry={onRetry} title={title} />
}
