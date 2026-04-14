import { useState, type FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import ErrorState from '@/components/ErrorState'
import { Skeleton } from '@/components/Loader'
import StatCard from '@/components/StatCard'
import { usePortfolio } from '@/context/PortfolioContext'
import { apiErrorMessage, profileApi, type Profile as ProfileData } from '@/lib/api'

function ProfileForm({ profile }: { profile: ProfileData }) {
  const queryClient = useQueryClient()
  const [name, setName] = useState(profile.name)
  const [email, setEmail] = useState(profile.email)
  const [password, setPassword] = useState('')

  const save = useMutation({
    mutationFn: profileApi.update,
    onSuccess: (user) => {
      queryClient.setQueryData(['profile'], user)
      setPassword('')
    },
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    save.mutate({ name, email, password: password || undefined })
  }

  return (
    <form onSubmit={submit} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h2 className="card-title" style={{ marginBottom: 0 }}>
        Edit profile
      </h2>
      <label className="field">
        <span className="stat-label">Full name</span>
        <input value={name} onChange={(event) => setName(event.target.value)} className="filter-input" required />
      </label>
      <label className="field">
        <span className="stat-label">Email address</span>
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="filter-input"
          required
        />
      </label>
      <label className="field">
        <span className="stat-label">New password (optional)</span>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Leave blank to keep your current password"
          className="filter-input"
          autoComplete="new-password"
        />
      </label>

      {save.isError && (
        <p role="alert" className="form-error">
          {apiErrorMessage(save.error, "Couldn't update your profile.")}
        </p>
      )}
      {save.isSuccess && (
        <p role="status" className="stat-delta gain">
          Profile updated.
        </p>
      )}

      <div className="modal-actions">
        <button type="submit" className="btn-primary" disabled={save.isPending}>
          {save.isPending ? 'Saving…' : 'Save changes'}
        </button>
      </div>
    </form>
  )
}

export default function Profile() {
  const { holdings, watchlist, nftHoldings } = usePortfolio()
  const { data: profile, isPending, isError, error, refetch } = useQuery({
    queryKey: ['profile'],
    queryFn: profileApi.get,
  })

  return (
    <div className="container">
      <title>Profile — Arthos</title>
      <div className="page-header">
        <div>
          <h1 className="page-title">Profile</h1>
          {profile && (
            <p className="page-subtitle">
              Signed in as {profile.email} · member since{' '}
              {new Date(profile.createdAt).toLocaleDateString([], { month: 'long', year: 'numeric' })}
            </p>
          )}
        </div>
      </div>

      <section className="stats-grid cols-3" aria-label="Account summary">
        <StatCard label="Coins held" value={holdings.length} />
        <StatCard label="NFTs owned" value={nftHoldings.length} />
        <StatCard label="Watchlisted" value={watchlist.length} />
      </section>

      <div style={{ maxWidth: 560 }}>
        {isPending ? (
          <Skeleton className="card-shape" style={{ height: 360 }} />
        ) : isError ? (
          <ErrorState
            error={{ message: apiErrorMessage(error) }}
            onRetry={refetch}
            title="Couldn't load your profile"
          />
        ) : (
          <ProfileForm profile={profile} />
        )}
      </div>
    </div>
  )
}
