import type { ReactNode } from 'react'
import Icon from './Icon'

interface ErrorStateProps {
  error?: { message?: string } | null
  onRetry?: () => unknown
  title?: string
  children?: ReactNode
}

export default function ErrorState({ error, onRetry, title = 'Something went wrong', children }: ErrorStateProps) {
  return (
    <div role="alert" className="error-state">
      <Icon name="alert" />
      <h2 className="error-title">{title}</h2>
      <p className="error-text">{error?.message ?? 'Please try again.'}</p>
      {children}
      {onRetry && (
        <button type="button" onClick={() => onRetry()} className="page-btn">
          <Icon name="refresh" />
          <span>Try again</span>
        </button>
      )}
    </div>
  )
}
