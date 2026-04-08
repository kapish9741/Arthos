import { Link } from 'react-router-dom'
import type { NftSummary } from '@/types/opensea'
import { nftHref } from '@/utils/nft'
import NftImage from './NftImage'

export default function NftCard({ nft, chain, index }: { nft: NftSummary; chain: string; index: number }) {
  return (
    <Link
      to={nftHref(chain, nft.contract, nft.identifier)}
      className="nft-card"
      style={{ animationDelay: `${Math.min(index * 30, 270)}ms` }}
    >
      <NftImage src={nft.display_image_url || nft.image_url} alt={nft.name ?? ''} />
      <div className="nft-card-body">
        <span className="token-name">{nft.name || `#${nft.identifier}`}</span>
        <span className="stat-sub mono">#{nft.identifier.length > 12 ? `${nft.identifier.slice(0, 10)}…` : nft.identifier}</span>
      </div>
    </Link>
  )
}
