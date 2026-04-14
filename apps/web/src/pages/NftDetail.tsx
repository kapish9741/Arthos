import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Icon from '@/components/Icon'
import { Skeleton } from '@/components/Loader'
import BuyNftDialog from '@/components/nft/BuyNftDialog'
import NftErrorState from '@/components/nft/NftErrorState'
import NftImage from '@/components/nft/NftImage'
import TraitList from '@/components/nft/TraitList'
import { useCurrency } from '@/context/CurrencyContext'
import { usePortfolio } from '@/context/PortfolioContext'
import { useExchangeRates } from '@/hooks/useCoins'
import { useBestListing, useNft } from '@/hooks/useNfts'
import { formatEth, formatPrice } from '@/utils/format'
import { chainLabel, shortAddress } from '@/utils/nft'
import { convertCurrency } from '@/utils/portfolio'

const ETH_CURRENCIES = ['ETH', 'WETH']

function BuyPanel({ chain, contract, tokenId, onBuy }: { chain: string; contract: string; tokenId: string; onBuy: () => void }) {
  const { currency } = useCurrency()
  const rates = useExchangeRates()
  const { nftHoldings } = usePortfolio()
  const { data, isPending, isError, error, refetch } = useBestListing(chain, contract, tokenId)
  const owned = nftHoldings.some((n) => n.chain === chain && n.contract === contract && n.tokenId === tokenId)

  if (isPending) return <Skeleton className="card-shape" style={{ height: 120 }} />
  if (isError) return <NftErrorState error={error} onRetry={refetch} title="Couldn't load the listing" />

  const price = data.price
  const buyable = price && ETH_CURRENCIES.includes(price.currency)

  return (
    <section className="card">
      <div className="price-block">
        <div>
          <span className="stat-label">{price ? 'Current price' : 'Not listed'}</span>
          <div className="stat-value-row">
            <span className="stat-value">{price ? formatEth(price.amount, price.currency) : '—'}</span>
            {buyable && (
              <span className="stat-sub">
                {formatPrice(convertCurrency(price.amount, 'eth', currency, rates.data?.rates), currency)}
              </span>
            )}
          </div>
        </div>
        {owned ? (
          <Link to="/portfolio" className="page-btn">
            <Icon name="wallet" />
            <span>In your portfolio</span>
          </Link>
        ) : (
          <button type="button" className="btn-primary" disabled={!buyable} onClick={onBuy}>
            <Icon name="wallet" />
            <span>Buy now</span>
          </button>
        )}
      </div>
      {!price && <p className="note" style={{ marginBottom: 0 }}>This NFT isn't listed for sale on OpenSea right now.</p>}
      {price && !buyable && (
        <p className="note" style={{ marginBottom: 0 }}>
          Only ETH-priced listings can be bought in Arthos (this one is in {price.currency}).
        </p>
      )}
    </section>
  )
}

export default function NftDetail() {
  const { chain = '', contract = '', tokenId = '' } = useParams()
  const navigate = useNavigate()
  const [buying, setBuying] = useState(false)
  const { data: nft, isPending, isError, error, refetch } = useNft(chain, contract, tokenId)

  const backTo = nft ? `/nfts/collection/${encodeURIComponent(nft.collection)}` : '/nfts'
  const backLink = (
    <Link to={backTo} className="back-link">
      <Icon name="arrowLeft" />
      {nft ? 'Collection' : 'NFTs'}
    </Link>
  )

  if (isPending) {
    return (
      <div className="container">
        {backLink}
        <div className="nft-detail">
          <Skeleton className="card-shape" style={{ aspectRatio: '1 / 1' }} />
          <Skeleton className="card-shape" style={{ height: 320 }} />
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="container">
        {backLink}
        <NftErrorState error={error} onRetry={refetch} title="Couldn't load this NFT" />
      </div>
    )
  }

  const name = nft.name || `#${nft.identifier}`
  const owner = nft.owners?.[0]?.address

  return (
    <div className="container">
      <title>{`${name} — Arthos NFTs`}</title>
      {backLink}

      <div className="nft-detail">
        <NftImage src={nft.display_image_url || nft.image_url} alt={name} />

        <div className="nft-detail-info">
          <div>
            <Link to={backTo} className="text-btn">
              {nft.collection}
            </Link>
            <h1 className="page-title" style={{ overflowWrap: 'anywhere' }}>
              {name}
            </h1>
            <div className="stat-value-row">
              <span className="chip">{chainLabel(chain)}</span>
              {nft.token_standard && <span className="chip">{nft.token_standard.toUpperCase()}</span>}
              {nft.rarity?.rank != null && <span className="chip">Rarity #{nft.rarity.rank}</span>}
            </div>
          </div>

          <BuyPanel chain={chain} contract={contract} tokenId={tokenId} onBuy={() => setBuying(true)} />

          {nft.is_suspicious && (
            <p className="note" role="alert" style={{ margin: 0 }}>
              OpenSea has flagged this item as suspicious.
            </p>
          )}

          <section className="card">
            <h2 className="card-title">Details</h2>
            <dl className="kv-list">
              <div>
                <dt>Owner</dt>
                <dd className="mono">{shortAddress(owner)}</dd>
              </div>
              <div>
                <dt>Contract</dt>
                <dd className="mono">{shortAddress(nft.contract)}</dd>
              </div>
              <div>
                <dt>Token ID</dt>
                <dd className="mono">{nft.identifier.length > 16 ? `${nft.identifier.slice(0, 14)}…` : nft.identifier}</dd>
              </div>
            </dl>
            {nft.description && <p className="about-text" style={{ marginTop: 16 }}>{nft.description}</p>}
            {nft.opensea_url && (
              <div className="link-row">
                <a href={nft.opensea_url} target="_blank" rel="noreferrer" className="page-btn">
                  <span>View on OpenSea</span>
                  <Icon name="external" />
                </a>
              </div>
            )}
          </section>
        </div>
      </div>

      {nft.traits && nft.traits.length > 0 && (
        <div style={{ marginTop: 32 }}>
          <TraitList traits={nft.traits} />
        </div>
      )}

      {buying && (
        <BuyNftDialogWithPrice
          chain={chain}
          contract={contract}
          tokenId={tokenId}
          nft={nft}
          onClose={() => setBuying(false)}
          onBought={() => navigate('/portfolio')}
        />
      )}
    </div>
  )
}

// Reads the (cached) listing so the dialog shows the same price the panel did.
function BuyNftDialogWithPrice({
  chain,
  contract,
  tokenId,
  nft,
  onClose,
  onBought,
}: {
  chain: string
  contract: string
  tokenId: string
  nft: NonNullable<ReturnType<typeof useNft>['data']>
  onClose: () => void
  onBought: () => void
}) {
  const { data } = useBestListing(chain, contract, tokenId)
  if (!data?.price) return null
  return <BuyNftDialog nft={nft} chain={chain} price={data.price} onClose={onClose} onBought={onBought} />
}
