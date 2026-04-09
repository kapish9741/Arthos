import type { NftTrait } from '@/types/opensea'

export default function TraitList({ traits }: { traits: NftTrait[] }) {
  return (
    <section className="card">
      <h2 className="card-title">Traits</h2>
      <div className="trait-grid">
        {traits.map((trait) => (
          <div key={`${trait.trait_type}:${trait.value}`} className="trait">
            <span className="stat-label">{trait.trait_type}</span>
            <strong title={String(trait.value)}>{String(trait.value)}</strong>
          </div>
        ))}
      </div>
    </section>
  )
}
