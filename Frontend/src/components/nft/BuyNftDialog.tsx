import { useEffect, useId } from 'react'
import { useCurrency } from '@/context/CurrencyContext'
import { useExchangeRates } from '@/hooks/useCoins'
import { useBuyNft } from '@/hooks/useNfts'
import { apiErrorMessage } from '@/lib/api'
import type { ListingPrice, Nft } from '@/types/opensea'
import { formatEth, formatPrice } from '@/utils/format'
import { convertCurrency } from '@/utils/portfolio'
import Icon from '../Icon'
import NftImage from './NftImage'

interface BuyNftDialogProps {
  nft: Nft
  chain: string
  price: ListingPrice
  onClose: () => void
  onBought: () => void
}

// Confirms a simulated purchase. The backend re-checks the live listing price.
export default function BuyNftDialog({ nft, chain, price, onClose, onBought }: BuyNftDialogProps) {
  const titleId = useId()
  const { currency } = useCurrency()
  const rates = useExchangeRates()
  const buy = useBuyNft()
  const fiat = convertCurrency(price.amount, 'eth', currency, rates.data?.rates)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const confirm = () =>
    buy.mutate(
      { chain, contract: nft.contract, tokenId: nft.identifier },
      { onSuccess: onBought },
    )

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
        className="card modal"
      >
        <div className="card-header">
          <h2 id={titleId} className="card-title">
            Buy {nft.name || `#${nft.identifier}`}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="icon-btn">
            <Icon name="x" />
          </button>
        </div>

        <div style={{ maxWidth: 160 }}>
          <NftImage src={nft.display_image_url || nft.image_url} />
        </div>

        <dl className="kv-list">
          <div>
            <dt>Price</dt>
            <dd>{formatEth(price.amount, price.currency)}</dd>
          </div>
          <div>
            <dt>≈ {currency.toUpperCase()}</dt>
            <dd>{formatPrice(fiat, currency)}</dd>
          </div>
        </dl>

        <p className="note" style={{ margin: 0 }}>
          This is a simulated purchase: the NFT is added to your Arthos portfolio at the current
          listing price. Nothing is bought on-chain and no crypto is spent.
        </p>

        {buy.isError && (
          <p role="alert" className="form-error">
            {apiErrorMessage(buy.error, "Couldn't complete the purchase.")}
          </p>
        )}

        <div className="modal-actions">
          <button type="button" onClick={onClose} className="page-btn">
            Cancel
          </button>
          <button type="button" onClick={confirm} className="btn-primary" disabled={buy.isPending}>
            {buy.isPending ? 'Buying…' : 'Confirm purchase'}
          </button>
        </div>
      </div>
    </div>
  )
}
