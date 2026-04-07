import { useState } from 'react'
import Icon from '../Icon'

// Square (or wide) media box with a placeholder for missing or broken images.
export default function NftImage({ src, alt = '', wide = false }: { src?: string | null; alt?: string; wide?: boolean }) {
  const [failed, setFailed] = useState(false)
  return (
    <div className={`nft-media ${wide ? 'wide' : ''}`}>
      {src && !failed ? (
        <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <Icon name="image" />
      )}
    </div>
  )
}
