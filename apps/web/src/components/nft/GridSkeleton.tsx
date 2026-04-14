import { Skeleton } from '../Loader'

export default function GridSkeleton({ count = 8, wide = false }: { count?: number; wide?: boolean }) {
  return (
    <div className="nft-grid" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="card-shape" style={{ aspectRatio: wide ? '16 / 13' : '3 / 4' }} />
      ))}
    </div>
  )
}
