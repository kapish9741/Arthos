import { describe, expect, it } from 'vitest'
import { chainLabel, eventPrice, nftHref, shortAddress } from '../nft'
import { formatEth } from '../format'

describe('eventPrice', () => {
  it('converts wei strings into ETH', () => {
    expect(eventPrice({ payment: { quantity: '1500000000000000000', decimals: 18, symbol: 'ETH' } })).toEqual({
      amount: 1.5,
      symbol: 'ETH',
    })
  })

  it('returns null without a payment', () => {
    expect(eventPrice({ payment: null })).toBeNull()
  })
})

describe('shortAddress', () => {
  it('keeps the start and end of long addresses', () => {
    expect(shortAddress('0x1234567890abcdef1234567890abcdef12345678')).toBe('0x1234…5678')
  })

  it('shows a dash for missing addresses', () => {
    expect(shortAddress(undefined)).toBe('—')
  })
})

describe('nftHref', () => {
  it('builds the detail URL', () => {
    expect(nftHref('ethereum', '0xabc', '42')).toBe('/nfts/ethereum/0xabc/42')
  })
})

describe('chainLabel', () => {
  it('names known chains and capitalizes others', () => {
    expect(chainLabel('matic')).toBe('Polygon')
    expect(chainLabel('newchain')).toBe('Newchain')
  })
})

describe('formatEth', () => {
  it('scales decimals with the amount', () => {
    expect(formatEth(0.012345)).toBe('0.0123 ETH')
    expect(formatEth(12.34567)).toBe('12.346 ETH')
    expect(formatEth(null)).toBe('—')
  })
})
