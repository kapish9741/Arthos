import { Link } from 'react-router-dom'
import type { Collection } from '@/types/opensea'
import { chainLabel } from '@/utils/nft'
import NftImage from './NftImage'

export default function CollectionCard({ collection, index }: { collection: Collection; index: number }) {
  const chain = collection.contracts?.[0]?.chain
  return (
    <Link
      to={`/nfts/collection/${encodeURIComponent(collection.collection)}`}
      className="nft-card"
      style={{ animationDelay: `${Math.min(index * 30, 270)}ms` }}
    >
      <NftImage src={collection.banner_image_url || collection.image_url} wide />
      <div className="nft-card-body">
        {collection.image_url && (
          <img className="collection-avatar" src={collection.image_url} alt="" loading="lazy" />
        )}
        <span className="token-name">{collection.name || collection.collection}</span>
        <span className="stat-sub">
          {[chain && chainLabel(chain), collection.category].filter(Boolean).join(' · ') || 'Collection'}
        </span>
      </div>
    </Link>
  )
}
