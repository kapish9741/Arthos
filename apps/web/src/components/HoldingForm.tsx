import { useEffect, useId, useState, type FormEvent } from 'react'
import { useCurrency } from '@/context/CurrencyContext'
import { useCoinsByIds } from '@/hooks/useCoins'
import { apiErrorMessage } from '@/lib/api'
import type { Holding, HoldingInput } from '@/types/portfolio'
import { CURRENCIES, formatPrice } from '@/utils/format'
import CoinSearch from './CoinSearch'
import Icon from './Icon'

interface SelectedCoin {
  id: string
  name: string
  symbol: string
  image: string | null
}

interface HoldingFormProps {
  // An existing holding when editing, or undefined when adding.
  initial?: Holding
  onSubmit: (values: HoldingInput) => Promise<unknown>
  onCancel: () => void
}

export default function HoldingForm({ initial, onSubmit, onCancel }: HoldingFormProps) {
  const { currency } = useCurrency()
  const titleId = useId()
  const buyCurrency = initial?.buyCurrency ?? currency

  const [coin, setCoin] = useState<SelectedCoin | null>(
    initial
      ? { id: initial.coinId, name: initial.name, symbol: initial.symbol, image: initial.image }
      : null,
  )
  const [quantity, setQuantity] = useState(initial ? String(initial.quantity) : '')
  const [buyPrice, setBuyPrice] = useState(initial ? String(initial.buyPrice) : '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  // Live price lets the user fill "bought today" in one click.
  const { data: market } = useCoinsByIds(coin && buyCurrency === currency ? [coin.id] : [])
  const currentPrice = market?.find((c) => c.id === coin?.id)?.current_price

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const qty = Number(quantity)
    const price = Number(buyPrice)
    if (!coin) return setError('Pick a coin.')
    if (!(qty > 0)) return setError('Quantity must be greater than 0.')
    if (buyPrice === '' || !(price >= 0)) return setError('Enter a valid buy price.')

    setSaving(true)
    setError('')
    try {
      await onSubmit({
        coinId: coin.id,
        name: coin.name,
        symbol: coin.symbol,
        image: coin.image,
        quantity: qty,
        buyPrice: price,
        buyCurrency,
      })
    } catch (err) {
      setError(apiErrorMessage(err, "Couldn't save this holding."))
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onSubmit={submit}
        onClick={(event) => event.stopPropagation()}
        className="card modal"
      >
        <div className="card-header">
          <h2 id={titleId} className="card-title">
            {initial ? 'Edit holding' : 'Add holding'}
          </h2>
          <button type="button" onClick={onCancel} aria-label="Close" className="icon-btn">
            <Icon name="x" />
          </button>
        </div>

        <div className="field">
          <span className="stat-label">Coin</span>
          {coin ? (
            <div className="selected-coin">
              {coin.image && <img src={coin.image} alt="" />}
              <span className="token-name">{coin.name}</span>
              <span className="token-symbol">{coin.symbol.toUpperCase()}</span>
              {!initial && (
                <button type="button" onClick={() => setCoin(null)} className="text-btn">
                  Change
                </button>
              )}
            </div>
          ) : (
            <CoinSearch
              variant="field"
              placeholder="Search for a coin..."
              onSelect={(result) =>
                setCoin({
                  id: result.id,
                  name: result.name,
                  symbol: result.symbol,
                  image: result.large ?? result.thumb,
                })
              }
            />
          )}
        </div>

        <div className="field-row">
          <label className="field">
            <span className="stat-label">Quantity</span>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
              placeholder="0.5"
              className="filter-input"
            />
          </label>
          <label className="field">
            <span className="stat-label">Buy price ({CURRENCIES[buyCurrency].label})</span>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={buyPrice}
              onChange={(event) => setBuyPrice(event.target.value)}
              placeholder="0.00"
              className="filter-input"
            />
          </label>
        </div>

        {currentPrice != null && (
          <button
            type="button"
            onClick={() => setBuyPrice(String(currentPrice))}
            className="text-btn"
            style={{ alignSelf: 'flex-start' }}
          >
            Use current price ({formatPrice(currentPrice, currency)})
          </button>
        )}

        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}

        <div className="modal-actions">
          <button type="button" onClick={onCancel} className="page-btn">
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving…' : initial ? 'Save' : 'Add'}
          </button>
        </div>
      </form>
    </div>
  )
}
